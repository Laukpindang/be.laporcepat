import {
  IsEmail,
  IsString,
  MinLength,
  IsNotEmpty,
  Length,
  Matches
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum Role {
  PELAPOR = 'PELAPOR',
  ADMIN = 'ADMIN',
  OPD = 'OPD'
}

export class RegisterDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty({ message: 'Nama wajib diisi' })
  name: string;

  @ApiProperty()
  @IsEmail({}, { message: 'Format email tidak valid' })
  @IsNotEmpty({ message: 'Email wajib diisi' })
  email: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty({ message: 'Password wajib diisi' })
  @MinLength(8, { message: 'Password minimal 8 karakter' })
  password: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty({ message: 'NIK wajib diisi' })
  @Length(16, 16, { message: 'NIK harus terdiri dari 16 digit' })
  @Matches(/^\d+$/, { message: 'NIK hanya boleh berisi angka' })
  nik: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty({ message: 'Nomor ponsel wajib diisi' })
  @Matches(/^(\+62|62|0)8[1-9][0-9]{6,11}$/, {
    message: 'Format nomor ponsel tidak valid'
  })
  phoneNumber: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty({ message: 'Kecamatan (districtId) wajib diisi' })
  districtId: string;
}

export class LoginDto {
  @ApiProperty()
  @IsNotEmpty({ message: 'Email tidak boleh kosong' })
  @IsEmail(undefined, { message: 'Email tidak valid' })
  email: string;

  @ApiProperty()
  @IsNotEmpty({ message: 'Password tidak boleh kosong' })
  @IsString({ message: 'Password harus berupa string' })
  @MinLength(8, { message: 'Password minimal 8 karakter' })
  password: string;
}
