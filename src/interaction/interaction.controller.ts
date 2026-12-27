import {
  Body,
  Controller,
  Headers,
  Post,
  Get,
  Query,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
  Param,
} from '@nestjs/common';
import {
  ApiBadGatewayResponse,
  ApiBadRequestResponse,
  ApiBody,
  ApiConsumes,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiInternalServerErrorResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiSecurity,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Express } from 'express';
import { ErrorResponseDto } from 'src/common/dto/error-response.dto';
import { TtsRequestDto } from 'src/task/dto/request.dto';
import {
  InteractionDetailResponseDto,
  InteractionListResponseDto,
  SttResponseDto,
  TtsResponseDto,
} from './dto/interaction-response.dto';
import { InteractionService } from './interaction.service';

@ApiTags('interactions')
@ApiSecurity('x-api-key')
@Controller('api/v1/interactions')
export class InteractionController {
  constructor(private readonly interactionService: InteractionService) {}

  /**
   * TEXT → SPEECH
   */
  @Post('tts')
  @ApiOperation({
    summary: 'Text to Speech',
    description:
      'Convert text input into spoken audio. Requires the x-api-key header (use Authorize in Swagger UI).',
  })
  @ApiBody({
    description: 'Text to convert into speech',
    type: TtsRequestDto,
  })
  @ApiCreatedResponse({
    description: 'TTS interaction completed',
    type: TtsResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'textInput is missing, empty or not a string',
    type: ErrorResponseDto,
  })
  @ApiUnauthorizedResponse({
    description: 'x-api-key header is missing, or the models server rejected it',
    type: ErrorResponseDto,
  })
  @ApiBadGatewayResponse({
    description: 'The models server is unreachable or returned an error',
    type: ErrorResponseDto,
  })
  @ApiInternalServerErrorResponse({
    description: 'Unexpected server error (for example MODELS_SERVER is not configured)',
    type: ErrorResponseDto,
  })
  async tts(
    @Headers('x-api-key') apiKey: string,
    @Body() body: TtsRequestDto,
  ) {
    const result = await this.interactionService.callTts(
      apiKey,
      body.textInput,
    );

    return {
      success: true,
      data: result,
    };
  }

  @Post('stt')
  @ApiOperation({
    summary: 'Speech to Text',
    description:
      'Upload an audio file and convert speech to text. Requires the x-api-key header (use Authorize in Swagger UI).',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Audio file to transcribe',
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'Audio file to transcribe',
        },
      },
      required: ['file'],
    },
  })
  @ApiCreatedResponse({
    description: 'STT interaction completed',
    type: SttResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'No file uploaded',
    type: ErrorResponseDto,
  })
  @ApiUnauthorizedResponse({
    description: 'x-api-key header is missing, or the models server rejected it',
    type: ErrorResponseDto,
  })
  @ApiBadGatewayResponse({
    description: 'The models server is unreachable or returned an error',
    type: ErrorResponseDto,
  })
  @ApiInternalServerErrorResponse({
    description: 'Unexpected server error (for example MODELS_SERVER is not configured)',
    type: ErrorResponseDto,
  })
  @UseInterceptors(FileInterceptor('file'))
  async stt(
    @Headers('x-api-key') apiKey: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    const result = await this.interactionService.speechToText(apiKey, file);

    return {
      success: true,
      data: result,
    };
  }

  @Get()
  @ApiOperation({
    summary: 'Get all interactions by API key',
    description:
      'Fetch all interactions created with the provided API key, with pagination and sorting. Requires the x-api-key header (use Authorize in Swagger UI).',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'Page number (default 1)',
    schema: { type: 'integer', minimum: 1, default: 1, example: 1 },
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Number of items per page (default 10)',
    schema: { type: 'integer', minimum: 1, default: 10, example: 10 },
  })
  @ApiQuery({
    name: 'sortBy',
    required: false,
    description: 'Field to sort by',
    schema: { type: 'string', default: 'createdAt', example: 'createdAt' },
  })
  @ApiQuery({
    name: 'sortOrder',
    required: false,
    description: 'Sort direction',
    schema: {
      type: 'string',
      enum: ['asc', 'desc'],
      default: 'desc',
      example: 'desc',
    },
  })
  @ApiOkResponse({
    description: 'Paginated list of interactions',
    type: InteractionListResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Invalid query parameters rejected by the models server',
    type: ErrorResponseDto,
  })
  @ApiUnauthorizedResponse({
    description: 'x-api-key header is missing, or the models server rejected it',
    type: ErrorResponseDto,
  })
  @ApiBadGatewayResponse({
    description: 'The models server is unreachable or returned an error',
    type: ErrorResponseDto,
  })
  @ApiInternalServerErrorResponse({
    description: 'Unexpected server error (for example MODELS_SERVER is not configured)',
    type: ErrorResponseDto,
  })
  async getAllInteractions(
    @Headers('x-api-key') apiKey: string,
    @Query('page') page: number,
    @Query('limit') limit: number,
    @Query('sortBy') sortBy: string,
    @Query('sortOrder') sortOrder: 'asc' | 'desc',
  ) {
    const result =
      await this.interactionService.getAllInteractionsByApiKey(
        apiKey,
        page,
        limit,
        sortBy,
        sortOrder,
      );

    return {
      success: true,
      data: result,
    };
  }

  @Get(':interactionId')
  @ApiOperation({
    summary: 'Get interaction by ID',
    description:
      'Fetch a single interaction by its ID. Only accessible with the API key that created it. Requires the x-api-key header (use Authorize in Swagger UI).',
  })
  @ApiParam({
    name: 'interactionId',
    description: 'UUID of the interaction',
    format: 'uuid',
    example: '92346480-5824-4788-873a-6aa79ddc7fff',
  })
  @ApiOkResponse({
    description: 'Interaction fetched successfully',
    type: InteractionDetailResponseDto,
  })
  @ApiUnauthorizedResponse({
    description: 'x-api-key header is missing, or the models server rejected it',
    type: ErrorResponseDto,
  })
  @ApiForbiddenResponse({
    description: 'The interaction belongs to a different API key',
    type: ErrorResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'Interaction not found',
    type: ErrorResponseDto,
  })
  @ApiBadGatewayResponse({
    description: 'The models server is unreachable or returned an error',
    type: ErrorResponseDto,
  })
  @ApiInternalServerErrorResponse({
    description: 'Unexpected server error (for example MODELS_SERVER is not configured)',
    type: ErrorResponseDto,
  })
  async getInteraction(
    @Headers('x-api-key') apiKey: string,
    @Param('interactionId') interactionId: string,
  ) {
    const result = await this.interactionService.getInteractionById(
      apiKey,
      interactionId,
    );

    return {
      success: true,
      data: result,
    };
  }
}
