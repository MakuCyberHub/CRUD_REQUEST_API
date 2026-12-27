import { Test, TestingModule } from '@nestjs/testing';
import { InteractionController } from './interaction.controller';
import { InteractionService } from './interaction.service';

describe('InteractionController', () => {
  let controller: InteractionController;
  let interactionService: jest.Mocked<InteractionService>;

  beforeEach(async () => {
    const mockInteractionService = {
      callTts: jest.fn(),
      speechToText: jest.fn(),
      getAllInteractionsByApiKey: jest.fn(),
      getInteractionById: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [InteractionController],
      providers: [
        { provide: InteractionService, useValue: mockInteractionService },
      ],
    }).compile();

    controller = module.get<InteractionController>(InteractionController);
    interactionService = module.get(InteractionService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('delegates tts to InteractionService.callTts', async () => {
    interactionService.callTts.mockResolvedValue({ audioUrl: 'test.wav' });

    await expect(
      controller.tts('test-key', { textInput: 'hello' }),
    ).resolves.toEqual({ success: true, data: { audioUrl: 'test.wav' } });
    expect(interactionService.callTts).toHaveBeenCalledWith(
      'test-key',
      'hello',
    );
  });
});
