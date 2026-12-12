import { Transform } from 'class-transformer';
import { IsOptional, IsString, MaxLength } from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

/** Send a field to change it; an empty string clears it. */
export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @Transform(trim)
  @MaxLength(50)
  displayName?: string;

  @IsOptional()
  @IsString()
  @Transform(trim)
  @MaxLength(80)
  jobTitle?: string;

  @IsOptional()
  @IsString()
  @Transform(trim)
  @MaxLength(80)
  location?: string;

  @IsOptional()
  @IsString()
  @Transform(trim)
  @MaxLength(500)
  bio?: string;
}
