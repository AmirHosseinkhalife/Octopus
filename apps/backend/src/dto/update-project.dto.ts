import { IsString, IsOptional, IsUrl, MaxLength, IsEnum } from 'class-validator';

export class UpdateProjectDto {
  @IsString()
  @IsOptional()
  @MaxLength(255)
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsUrl()
  @IsOptional()
  @MaxLength(2048)
  baseUrl?: string;

  @IsEnum(['active', 'archived', 'deleted'])
  @IsOptional()
  status?: 'active' | 'archived' | 'deleted';
}

