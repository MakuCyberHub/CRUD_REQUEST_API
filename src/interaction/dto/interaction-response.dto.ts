import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class TtsResultDto {
  @ApiProperty({
    description: 'Unique identifier of the interaction',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({ description: 'Model used for the interaction', example: 'TTS' })
  model: string;

  @ApiProperty({
    description: 'Text that was converted into speech',
    example: "Menene ma'anar program a hausa?",
  })
  textInput: string;

  @ApiProperty({
    description: 'URL of the generated audio file',
    example: 'https://example.com/audio-output.wav',
  })
  audioOutput: string;

  @ApiProperty({
    description: 'When the interaction was created',
    example: '2026-01-20T10:00:00.000Z',
    type: String,
    format: 'date-time',
  })
  createdAt: Date;
}

export class TtsResponseDto {
  @ApiProperty({ description: 'Whether the request succeeded', example: true })
  success: boolean;

  @ApiProperty({
    description: 'Result returned by the models server',
    type: TtsResultDto,
  })
  data: TtsResultDto;
}

export class SttResultDto {
  @ApiProperty({
    description: 'Unique identifier of the interaction',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({ description: 'Model used for the interaction', example: 'STT' })
  model: string;

  @ApiProperty({
    description: 'URL of the transcribed audio file',
    example: 'https://example.com/audio-input.wav',
  })
  audioInput: string;

  @ApiProperty({
    description: 'Transcribed text',
    example: "Sana'a tana nufin aikin da mutum ke yi don samun riba.",
  })
  textOutput: string;

  @ApiProperty({
    description: 'When the interaction was created',
    example: '2026-01-20T10:05:00.000Z',
    type: String,
    format: 'date-time',
  })
  createdAt: Date;
}

export class SttResponseDto {
  @ApiProperty({ description: 'Whether the request succeeded', example: true })
  success: boolean;

  @ApiProperty({
    description: 'Result returned by the models server',
    type: SttResultDto,
  })
  data: SttResultDto;
}

export class InteractionSummaryDto {
  @ApiProperty({
    description: 'Unique identifier of the interaction',
    example: '87980f45-cdf6-4090-9816-70f11277821e',
  })
  id: string;

  @ApiProperty({
    description: 'Type of interaction',
    enum: ['TTS', 'STT'],
    example: 'TTS',
  })
  type: string;

  @ApiProperty({
    description: 'Status of the interaction',
    enum: ['completed', 'pending', 'failed'],
    example: 'completed',
  })
  status: string;

  @ApiProperty({
    description: 'When the interaction was created',
    example: '2026-01-20T10:00:00.000Z',
    type: String,
    format: 'date-time',
  })
  createdAt: string;
}

export class InteractionMetaDto {
  @ApiProperty({ description: 'Current page number', example: 1 })
  page: number;

  @ApiProperty({ description: 'Number of items per page', example: 10 })
  limit: number;

  @ApiProperty({ description: 'Total number of interactions', example: 24 })
  total: number;
}

export class InteractionListDataDto {
  @ApiProperty({
    description: 'Interactions on the current page',
    type: [InteractionSummaryDto],
  })
  items: InteractionSummaryDto[];

  @ApiProperty({ description: 'Pagination metadata', type: InteractionMetaDto })
  meta: InteractionMetaDto;
}

export class InteractionListResponseDto {
  @ApiProperty({ description: 'Whether the request succeeded', example: true })
  success: boolean;

  @ApiProperty({
    description: 'Paginated interactions',
    type: InteractionListDataDto,
  })
  data: InteractionListDataDto;
}

export class InteractionResultDto {
  @ApiPropertyOptional({
    description: 'URL of the audio produced by a TTS interaction',
    example: 'https://example.com/audio.wav',
  })
  audioUrl?: string;

  @ApiPropertyOptional({
    description: 'Text produced by an STT interaction',
    example: "Sana'a tana nufin aikin da mutum ke yi don samun riba.",
  })
  textOutput?: string;
}

export class InteractionDetailDto {
  @ApiProperty({
    description: 'Unique identifier of the interaction',
    example: '92346480-5824-4788-873a-6aa79ddc7fff',
  })
  id: string;

  @ApiProperty({
    description: 'Type of interaction',
    enum: ['TTS', 'STT'],
    example: 'TTS',
  })
  type: string;

  @ApiProperty({
    description: 'Status of the interaction',
    enum: ['completed', 'pending', 'failed'],
    example: 'completed',
  })
  status: string;

  @ApiProperty({
    description: 'Result of the interaction',
    type: InteractionResultDto,
  })
  result: InteractionResultDto;

  @ApiProperty({
    description: 'When the interaction was created',
    example: '2026-01-20T10:00:00.000Z',
    type: String,
    format: 'date-time',
  })
  createdAt: string;

  @ApiProperty({
    description: 'Masked API key that created the interaction',
    example: 'sk_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  })
  apiKey: string;
}

export class InteractionDetailResponseDto {
  @ApiProperty({ description: 'Whether the request succeeded', example: true })
  success: boolean;

  @ApiProperty({
    description: 'The requested interaction',
    type: InteractionDetailDto,
  })
  data: InteractionDetailDto;
}
