import {
  Controller,
  Get,
  Put,
  Delete,
  Body,
  Param,
  Query,
  Res,
  UseGuards,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import { Response } from 'express';
import { User } from '@prisma/client';
import { UsersService } from './users.service';
import { UpdateUserDto, ChangePasswordDto } from './dto/user.dto';
import { ResponseHelper } from '../../common/helpers/response.helper';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly responseHelper: ResponseHelper,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Res() res: Response,
  ): Promise<void> {
    const result = await this.usersService.findAll(page, limit);
    return this.responseHelper.success(
      res,
      'Users retrieved successfully',
      result,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Get('search')
  async search(
    @Query('q') query: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Res() res: Response,
  ): Promise<void> {
    const result = await this.usersService.searchUsers(query, page, limit);
    return this.responseHelper.success(res, 'Search results retrieved', result);
  }

  @UseGuards(JwtAuthGuard)
  @Get('feed')
  async getFeed(
    @CurrentUser() user: User,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Res() res: Response,
  ): Promise<void> {

    const users = await this.usersService.getFeed(
      user.id.toString(),
      page,
      limit,
    );
    return this.responseHelper.success(res, 'Feed retrieved successfully', {
      users,
    });
  }

  @UseGuards(JwtAuthGuard)
  @Get('view-profile')
  async me(
    @CurrentUser() user: User,
    @Res() res: Response,
  ): Promise<void> {
    console.log('🔍 [User] Fetching profile for user ID:', user.id.toString());
    const profile = await this.usersService.myProfile(user.id.toString());
    return this.responseHelper.success(res, 'Profile retrieved successfully', {
      user: profile,
    });
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async findOne(@Param('id') id: string, @Res() res: Response): Promise<void> {
    const user = await this.usersService.findOne(id);
    return this.responseHelper.success(res, 'User retrieved successfully', {
      user,
    });
  }

  @UseGuards(JwtAuthGuard)
  @Put('update-profile')
  async updateProfile(
    @CurrentUser() user: User,
    @Body() updateUserDto: UpdateUserDto,
    @Res() res: Response,
  ): Promise<void> {
    const updatedUser = await this.usersService.update(
      user.id.toString(),
      updateUserDto,
    );
    return this.responseHelper.success(res, 'Profile updated successfully', {
      user: updatedUser,
    });
  }

  @UseGuards(JwtAuthGuard)
  @Put('change-password')
  async changePassword(
    @CurrentUser() user: User,
    @Body() changePasswordDto: ChangePasswordDto,
    @Res() res: Response,
  ): Promise<void> {
    await this.usersService.changePassword(
      user.id.toString(),
      changePasswordDto,
    );
    return this.responseHelper.success(res, 'Password changed successfully');
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async remove(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Res() res: Response,
  ): Promise<void> {
    // Users can only delete their own account
    if (user.id.toString() !== id && user.role !== 'admin') {
      return this.responseHelper.forbidden(
        res,
        'You can only delete your own account',
      );
    }

    await this.usersService.delete(id);
    return this.responseHelper.success(res, 'User deleted successfully');
  }
}
