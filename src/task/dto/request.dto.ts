import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class TtsRequestDto {
  @ApiProperty({
    description: 'The text to convert into speech',
    example: "Menene ma'anar program a hausa?",
    required: true,
  })
  @IsString({ message: 'textInput must be a string' })
  @IsNotEmpty({ message: 'textInput cannot be empty' })
  textInput: string;
}
