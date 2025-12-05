import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  // TODO Day 2: implement full signup with JWT issuing
  async signup(_data: SignupDto) {
    return { message: 'Signup not implemented yet' };
  }

  // TODO Day 2: implement login + JWT
  async login(_data: LoginDto) {
    return { message: 'Login not implemented yet' };
  }

  // TODO Day 2: implement me() based on JWT
  async me() {
    return { message: 'Me endpoint not implemented yet' };
  }
}
