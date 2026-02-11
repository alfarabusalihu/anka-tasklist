import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto/register.dto';
import { User } from '@prisma/client';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateUser(
    email: string,
    pass: string,
  ): Promise<Partial<User> | null> {
    const user = await this.usersService.findOne(email);
    if (user && user.password && (await bcrypt.compare(pass, user.password))) {
      const { password, ...result } = user;
      return result;
    }
    return null;
  }

  async login(user: Partial<User> & { id: string }) {
    const payload = { email: user.email, sub: user.id };
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    };
  }

  async register(registerDto: RegisterDto): Promise<Partial<User>> {
    const hashedPassword = await bcrypt.hash(registerDto.password, 10);
    const user = await this.usersService.create({
      email: registerDto.email,
      password: hashedPassword,
      name: registerDto.name,
    });
    const { password: _, ...result } = user;
    return result;
  }

  async validateGoogleUser(details: {
    email: string;
    name: string;
    googleId: string;
  }): Promise<User> {
    const user = await this.usersService.findOneByGoogleId(details.googleId);
    if (user) return user;

    // If not found by GoogleId, check if email exists (might be created locally)
    const userByEmail = await this.usersService.findOne(details.email);
    if (userByEmail) {
      // Link Google ID to existing user if not already linked
      if (!userByEmail.googleId) {
        return this.usersService.update(userByEmail.id, {
          googleId: details.googleId,
        });
      }
      return userByEmail;
    }

    return this.usersService.create({
      email: details.email,
      name: details.name,
      googleId: details.googleId,
    });
  }

  async getProfile(userId: string): Promise<Partial<User> | null> {
    const user = await this.usersService.findOneById(userId);
    if (user) {
      const { password: _, ...result } = user;
      return result;
    }
    return null;
  }
}
