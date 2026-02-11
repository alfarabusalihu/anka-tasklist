import {
  Controller,
  Post,
  Body,
  UseGuards,
  Get,
  Req,
  Res,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { AuthGuard } from '@nestjs/passport';
import type { Request, Response } from 'express';
import { ConfigService } from '@nestjs/config';

import { User } from '@prisma/client';

interface RequestWithUser extends Request {
  user: User;
}

interface RequestWithJwt extends Request {
  user: { userId: string; email: string };
}

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private configService: ConfigService,
  ) {}

  @Post('register')
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('login')
  @UseGuards(AuthGuard('local'))
  async login(@Req() req: RequestWithUser, @Body() _loginDto: LoginDto) {
    // LocalStrategy validates user and attaches to req.user
    return this.authService.login(req.user);
  }

  @Get('google')
  @UseGuards(AuthGuard('google'))
  async googleAuth(@Req() _req: Request) {
    // Guard initiates Google OAuth flow
  }

  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  async googleAuthRedirect(@Req() req: RequestWithUser, @Res() res: Response) {
    const { access_token } = await this.authService.login(req.user);
    // Redirect to frontend with token
    const clientUrl =
      this.configService.get<string>('CLIENT_URL') || 'http://localhost:5173';
    return res.redirect(`${clientUrl}/auth/callback?token=${access_token}`);
  }

  @Get('me')
  @UseGuards(AuthGuard('jwt'))
  async getMe(@Req() req: RequestWithJwt) {
    return this.authService.getProfile(req.user.userId);
  }
}
