import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import { PrismaService } from '../prisma/prisma.service';
import { CustomersService } from '../customers/customers.service';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';
import { JwtUser } from './strategies/jwt.strategy';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly customersService: CustomersService,
    private readonly jwtService: JwtService,
  ) {}

  private buildTokenPayload(customer: {
    id: string;
    email: string;
    name: string;
  }) {
    return {
      sub: customer.id,
      email: customer.email, // Re-check this
      name: customer.name,
    };
  }

  async signup(data: SignupDto) {
    const existing = await this.customersService.findByEmail(data.email);
    if (existing) {
      throw new ConflictException('Email is already registered');
    }

    const created = await this.customersService.create(data);
    const payload = this.buildTokenPayload(created);
    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
      user: created,
    };
  }

  async login(data: LoginDto) {
    const user = await this.customersService.findByEmail(data.email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const passwordMatches = await bcrypt.compare(data.password, user.password);
    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const { password, ...safeUser } = user;
    const payload = this.buildTokenPayload(safeUser);
    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
      user: safeUser,
    };
  }

  async me(currentUser: JwtUser) {
    // Option 1: return the user from token (fast, consistent)
    // Option 2: re-load from DB to reflect latest changes.
    const customer = await this.prisma.customer.findUnique({
      where: { id: currentUser.id },
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return customer;
  }
}
