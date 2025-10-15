import { IsNotEmpty, IsString, MaxLength, IsMongoId } from 'class-validator';

export class SendMessageDto {
  @IsNotEmpty()
  @IsMongoId()
  receiverId: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(5000)
  message: string;
}
