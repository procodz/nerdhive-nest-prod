import { Controller, Post, Body, Res, UseGuards, Get } from '@nestjs/common';
import { Response } from 'express';
import { AuthService } from './auth.service';
import { RegisterDto, LoginDto, RefreshTokenDto } from './dto/auth.dto';
import { ResponseHelper } from '../../common/helpers/response.helper';
import { LocalAuthGuard } from '../../common/guards/local-auth.guard';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserDocument } from '../users/schemas/user.schema';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly responseHelper: ResponseHelper,
  ) {}

  @Post('register')
  async register(
    @Body() registerDto: RegisterDto,
    @Res() res: Response,
  ): Promise<void> {
    const { user, accessToken, refreshToken } =
      await this.authService.register(registerDto);

    // Set access token in httpOnly cookie
    res.cookie('token', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000, // 1 day
    });

    // Set refresh token in httpOnly cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    return this.responseHelper.created(
      res,
      'User registered successfully',
      {
        user: {
          _id: user._id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
        },
      },
      accessToken,
    );
  }

  @UseGuards(LocalAuthGuard)
  @Post('login')
  async login(@Body() loginDto: LoginDto, @Res() res: Response): Promise<void> {
    const { user, accessToken, refreshToken } =
      await this.authService.login(loginDto);

    // console.log('🍪 [Auth] Setting cookies:', {
    //   accessToken: accessToken ? `${accessToken.substring(0, 20)}...` : 'MISSING',
    //   refreshToken: refreshToken ? `${refreshToken.substring(0, 20)}...` : 'MISSING',
    // });

    // Set access token in httpOnly cookie
    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000, // 1 day
    });

    // Set refresh token in httpOnly cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    // console.log('✅ [Auth] Cookies set successfully');

    return this.responseHelper.success(
      res,
      'Login successful',
      {
        user: {
          _id: user._id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          photoUrl: user.photoUrl,
        },
      },
      accessToken,
    );
  }

  @Post('refresh')
  async refreshToken(
    @Body() refreshTokenDto: RefreshTokenDto,
    @Res() res: Response,
  ): Promise<void> {
    const { accessToken, refreshToken } = await this.authService.refreshTokens(
      refreshTokenDto.refreshToken,
    );

    // Set access token in httpOnly cookie
    res.cookie('token', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000, // 1 day
    });

    // Update refresh token in cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    return this.responseHelper.success(
      res,
      'Token refreshed successfully',
      null,
      accessToken,
    );
  }

  @Post('logout')
  async logout(@Res() res: Response): Promise<void> {
    // Clear both cookies without requiring authentication
    // This allows logout even if the token is invalid or user doesn't exist
    res.clearCookie('token');
    res.clearCookie('refreshToken');

    return this.responseHelper.success(res, 'Logout successful');
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getCurrentUser(
    @CurrentUser() user: UserDocument,
    @Res() res: Response,
  ): Promise<void> {
    return this.responseHelper.success(res, 'User retrieved successfully', {
      user,
    });
  }
}
