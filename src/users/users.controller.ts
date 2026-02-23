import {
  Controller,
  Get,
  Post,
  Req,
  // Query,
  Body,
  Param,
  Patch,
  // Delete,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { User } from './user.entity';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthUser } from '../auth/types';
import type { FileIdDto } from '../files/types';

@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  getAll(): Promise<User[]> {
    const users = this.usersService.testGetAll();
    return users;
  }

  @Get(':id')
  getById(@Param('id') id: string): Promise<User | null> {
    return this.usersService.findById(id);
  }

  @Post()
  create(@Body() dto: CreateUserDto): Promise<User> {
    return this.usersService.create(dto);
  }

  @Patch('me/avatar')
  async setMyAvatar(@Req() req: Request & { user?: AuthUser }, @Body() body: FileIdDto) {
    return this.usersService.setAvatar((req.user as AuthUser).sub, body.fileId);
  }

  // @Patch(':id')
  // update(@Param('id') id: string, @Body() dto: UpdateUserDto): IUser | undefined {
  //   // return this.usersService.update(id, dto);
  // }

  // @Delete(':id')
  // delete(@Param('id') id: string): void {
  //   // this.usersService.delete(id);
  // }
}
