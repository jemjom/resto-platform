import {
  IsString, IsNumber, IsOptional, IsBoolean, IsArray, IsUUID, MinLength, Min,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateProductDto {
  @ApiProperty({ example: 'Burger Classique' })
  @IsString()
  @MinLength(2)
  name: string;

  @ApiProperty({ example: 'Un délicieux burger avec frites maison', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 14.90 })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  image?: string;

  @ApiProperty()
  @IsUUID()
  categoryId: string;

  @ApiProperty({ example: true, required: false })
  @IsOptional()
  @IsBoolean()
  available?: boolean;

  @ApiProperty({ example: false, required: false })
  @IsOptional()
  @IsBoolean()
  popular?: boolean;

  @ApiProperty({ example: 15, required: false })
  @IsOptional()
  @IsNumber()
  preparationTime?: number;

  @ApiProperty({ example: ['gluten', 'lactose'], required: false })
  @IsOptional()
  @IsArray()
  allergens?: string[];
}
