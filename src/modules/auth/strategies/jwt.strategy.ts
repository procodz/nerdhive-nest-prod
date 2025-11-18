import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../../users/schemas/user.schema';
import { JwtPayload } from '../../../common/interfaces';
import { Request } from 'express';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (request: Request) => {
          const token = request?.cookies?.token;
          // console.log(
          //   '🔍 [JWT] Extracting from cookie (token):',
          //   token ? `${token.substring(0, 20)}...` : 'NOT FOUND',
          // );
          return token;
        },
        (request: Request) => {
          const authHeader = request.headers.authorization;
          // console.log(
          //   '🔍 [JWT] Extracting from Auth header:',
          //   authHeader ? `${authHeader.substring(0, 30)}...` : 'NOT FOUND',
          // );
          return ExtractJwt.fromAuthHeaderAsBearerToken()(request);
        },
      ]),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('jwt.secret'),
    });
    console.log(
      '✅ [JWT] Strategy initialized with secret:',
      configService.get<string>('jwt.secret')?.substring(0, 10) + '...',
    );
  }

  async validate(payload: JwtPayload): Promise<UserDocument> {
    console.log('🔍 [JWT] Validating payload:', payload);

    const user = await this.userModel.findById(payload.sub);

    console.log('🔍 [JWT] User found:', user ? `Yes (${user.email})` : 'No');

    if (!user) {
      console.log('❌ [JWT] User not found in database');
      throw new UnauthorizedException('User not found');
    }

    if (!user.isActive) {
      console.log('❌ [JWT] User account is inactive');
      throw new UnauthorizedException('User account is inactive');
    }

    console.log('✅ [JWT] Validation successful for:', user.email);
    return user;
  }
}
