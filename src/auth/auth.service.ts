import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto, RegisterDto } from './dto/auth.dto';

export interface AuthResponse {
  id: string;
  role: string;
  name: string;
  accessToken: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResponse> {
    const normalizedEmail = dto.email.trim().toLowerCase();

    const existingAccount = await this.prisma.account.findUnique({
      where: { email: normalizedEmail },
      select: { id: true },
    });
    if (existingAccount) {
      throw new ConflictException('Email sudah terdaftar');
    }

    const existingNik = await this.prisma.reporterProfile.findUnique({
      where: { nik: dto.nik },
      select: { accountId: true },
    });
    if (existingNik) {
      throw new ConflictException('NIK sudah terdaftar');
    }

    const district = await this.prisma.district.findUnique({
      where: { id: dto.districtId },
      select: { id: true },
    });
    if (!district) {
      throw new BadRequestException('Kecamatan (districtId) tidak ditemukan');
    }

    const hashedPassword = await argon2.hash(dto.password);

    const account = await this.prisma.$transaction(async (tx) => {
      return tx.account.create({
        data: {
          name: dto.name.trim(),
          email: normalizedEmail,
          password: hashedPassword,
          role: 'PELAPOR',
          reporterProfile: {
            create: {
              nik: dto.nik,
              phoneNumber: dto.phoneNumber,
              districtId: dto.districtId,
            },
          },
        },
        select: {
          id: true,
          role: true,
          name: true,
          email: true,
        },
      });
    });

    const accessToken = await this.signToken(account.id, account.email);

    return {
      id: account.id,
      role: account.role,
      name: account.name,
      accessToken,
    };
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    const normalizedEmail = dto.email.trim().toLowerCase();

    const account = await this.prisma.account.findUnique({
      where: { email: normalizedEmail },
      select: {
        id: true,
        role: true,
        name: true,
        email: true,
        password: true,
      },
    });

    if (!account) {
      throw new UnauthorizedException('Email atau password salah');
    }

    const isPasswordValid = await argon2.verify(account.password, dto.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Email atau password salah');
    }

    const accessToken = await this.signToken(account.id, account.email);

    return {
      id: account.id,
      role: account.role,
      name: account.name,
      accessToken,
    };
  }

  private async signToken(userId: string, email: string): Promise<string> {
    const payload = {
      sub: userId,
      email,
    };

    return this.jwtService.signAsync(payload);
  }
}