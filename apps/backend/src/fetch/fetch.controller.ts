import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { IsString, IsNotEmpty, IsOptional, IsNumber, Min, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { FetchService } from './fetch.service';

class FetchDto {
  @IsString()
  @IsNotEmpty()
  url!: string;
}

class FetchWithPlaywrightDto {
  @IsString()
  @IsNotEmpty()
  url!: string;

  @IsOptional()
  @IsNumber()
  @Min(100)
  width?: number;

  @IsOptional()
  @IsNumber()
  @Min(100)
  height?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  waitFor?: number;

  @IsOptional()
  @IsNumber()
  @Min(10000)
  timeout?: number; // Timeout in milliseconds (default: 60000)
}

class SelectorDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsNotEmpty()
  selector!: string;

  @IsOptional()
  @IsString()
  xpath?: string;
}

class ExtractDataDto {
  @IsString()
  @IsNotEmpty()
  url!: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SelectorDto)
  selectors!: SelectorDto[];

  @IsOptional()
  @IsNumber()
  @Min(0)
  waitFor?: number;

  @IsOptional()
  @IsNumber()
  @Min(10000)
  timeout?: number;
}

@Controller('fetch')
export class FetchController {
  constructor(private readonly fetchService: FetchService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async fetch(@Body() fetchDto: FetchDto) {
    const result = await this.fetchService.fetchUrl(fetchDto.url);
    return {
      success: true,
      data: result,
    };
  }

  @Post('playwright')
  @HttpCode(HttpStatus.OK)
  async fetchWithPlaywright(@Body() dto: FetchWithPlaywrightDto) {
    const result = await this.fetchService.fetchWithPlaywright(dto.url, {
      width: dto.width,
      height: dto.height,
      waitFor: dto.waitFor,
      timeout: dto.timeout,
    });
    return {
      success: true,
      data: result,
    };
  }

  @Post('extract')
  @HttpCode(HttpStatus.OK)
  async extractData(@Body() dto: ExtractDataDto) {
    const result = await this.fetchService.extractData(
      dto.url,
      dto.selectors,
      {
        waitFor: dto.waitFor,
        timeout: dto.timeout,
      }
    );
    return {
      success: true,
      data: result,
    };
  }
}

