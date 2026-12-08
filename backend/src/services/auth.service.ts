import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/AppError.js';

export interface RegisterInput {
  email: string;
  password: string;
  nom: string;
  telephone: string;
  entreprise?: string;
}

export interface LoginInput {
  identifier: string;
  password: string;
}

function signToken(userId: string): string {
  return jwt.sign({ userId }, process.env.JWT_SECRET ?? '', {
    expiresIn: (process.env.JWT_EXPIRES_IN ?? '7d') as jwt.SignOptions['expiresIn'],
  });
}

export async function registerUser(input: RegisterInput) {
  // Check if email already exists
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) throw new AppError('Email already in use.', 409);

  const passwordHash = await bcrypt.hash(input.password, 12);

  // Create User + Client in one transaction
  const result = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email: input.email,
        passwordHash,
        nom: input.nom,
        role: 'CLIENT',
      },
    });

    const client = await tx.client.create({
      data: {
        userId: user.id,
        nom: input.nom,
        email: input.email,
        telephone: input.telephone,
        entreprise: input.entreprise,
        // Required profile fields (validated and collected in Part B register)
        typeClient: 'PARTICULIER',
        adresse: '',
        ville: '',
        gouvernorat: '',
      },
    });

    return { user, client };
  });

  const token = signToken(result.user.id);

  return {
    token,
    user: {
      id: result.user.id,
      email: result.user.email,
      nom: result.user.nom,
      role: result.user.role,
    },
  };
}

export async function loginUser(input: LoginInput) {
  const identifier = input.identifier.trim();
  const user = /^\d{8}$/.test(identifier)
    ? await prisma.user.findUnique({ where: { cin: identifier } })
    : await prisma.user.findUnique({ where: { email: identifier } });
  if (!user) throw new AppError('Identifiants incorrects', 401);

  const valid = await bcrypt.compare(input.password, user.passwordHash);
  if (!valid) throw new AppError('Identifiants incorrects', 401);

  const token = signToken(user.id);

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      nom: user.nom,
      role: user.role,
    },
  };
}

export async function getMe(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      nom: true,
      role: true,
      createdAt: true,
      client: {
        select: {
          id: true,
          telephone: true,
          entreprise: true,
        },
      },
    },
  });

  if (!user) throw new AppError('User not found.', 404);
  return user;
}
