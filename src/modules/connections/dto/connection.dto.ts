import {
  IsNotEmpty,
  IsString,
  IsOptional,
  MaxLength,
  IsEnum,
  IsMongoId,
} from 'class-validator';
import { ConnectionStatus } from '../../../common/enums';

export class SendConnectionRequestDto {
  @IsNotEmpty()
  @IsMongoId()
  toUserId: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  message?: string;
}

export class RespondConnectionDto {
  @IsNotEmpty()
  @IsEnum(ConnectionStatus)
  status:
    | ConnectionStatus.ACCEPTED
    | ConnectionStatus.REJECTED
    | ConnectionStatus.IGNORED;
}
