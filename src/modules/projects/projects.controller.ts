import {
  Controller,
  Get,
  Post,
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
import { ProjectsService } from './projects.service';
import { CreateProjectDto, UpdateProjectDto } from './dto/project.dto';
import { ResponseHelper } from '../../common/helpers/response.helper';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserDocument } from '../users/schemas/user.schema';

@Controller('projects')
export class ProjectsController {
  constructor(
    private readonly projectsService: ProjectsService,
    private readonly responseHelper: ResponseHelper,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async create(
    @CurrentUser() user: UserDocument,
    @Body() createProjectDto: CreateProjectDto,
    @Res() res: Response,
  ): Promise<void> {
    const project = await this.projectsService.create(
      user._id.toString(),
      createProjectDto,
    );
    return this.responseHelper.created(res, 'Project created successfully', {
      project,
    });
  }

  @Get()
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('status') status: string | undefined,
    @Query('visibility') visibility: string | undefined,
    @Res() res: Response,
  ): Promise<void> {
    const filters: any = {};
    if (status) filters.status = status;
    if (visibility) filters.visibility = visibility;

    const result = await this.projectsService.findAll(page, limit, filters);
    return this.responseHelper.success(
      res,
      'Projects retrieved successfully',
      result,
    );
  }

  @Get('featured')
  async getFeatured(@Res() res: Response): Promise<void> {
    const projects = await this.projectsService.getFeaturedProjects(10);
    return this.responseHelper.success(res, 'Featured projects retrieved', {
      projects,
    });
  }

  @Get('search')
  async search(
    @Query('q') query: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Res() res: Response,
  ): Promise<void> {
    const result = await this.projectsService.searchProjects(
      query,
      page,
      limit,
    );
    return this.responseHelper.success(res, 'Search results retrieved', result);
  }

  @UseGuards(JwtAuthGuard)
  @Get('my-projects')
  async getMyProjects(
    @CurrentUser() user: UserDocument,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Res() res: Response,
  ): Promise<void> {
    const projects = await this.projectsService.findUserProjects(
      user._id.toString(),
      page,
      limit,
    );
    return this.responseHelper.success(
      res,
      'Your projects retrieved successfully',
      { projects },
    );
  }

  @Get('user/:userId')
  async getUserProjects(
    @Param('userId') userId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Res() res: Response,
  ): Promise<void> {
    const projects = await this.projectsService.findUserProjects(
      userId,
      page,
      limit,
    );
    return this.responseHelper.success(
      res,
      'User projects retrieved successfully',
      { projects },
    );
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Res() res: Response): Promise<void> {
    const project = await this.projectsService.findOne(id);
    return this.responseHelper.success(res, 'Project retrieved successfully', {
      project,
    });
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  async update(
    @CurrentUser() user: UserDocument,
    @Param('id') id: string,
    @Body() updateProjectDto: UpdateProjectDto,
    @Res() res: Response,
  ): Promise<void> {
    const project = await this.projectsService.update(
      id,
      user._id.toString(),
      updateProjectDto,
    );
    return this.responseHelper.success(res, 'Project updated successfully', {
      project,
    });
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async remove(
    @CurrentUser() user: UserDocument,
    @Param('id') id: string,
    @Res() res: Response,
  ): Promise<void> {
    await this.projectsService.delete(id, user._id.toString());
    return this.responseHelper.success(res, 'Project deleted successfully');
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/like')
  async toggleLike(
    @Param('id') id: string,
    @Res() res: Response,
  ): Promise<void> {
    const project = await this.projectsService.toggleLike(id);
    return this.responseHelper.success(res, 'Project liked', { project });
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/collaborators/:collaboratorId')
  async addCollaborator(
    @CurrentUser() user: UserDocument,
    @Param('id') id: string,
    @Param('collaboratorId') collaboratorId: string,
    @Res() res: Response,
  ): Promise<void> {
    const project = await this.projectsService.addCollaborator(
      id,
      user._id.toString(),
      collaboratorId,
    );
    return this.responseHelper.success(res, 'Collaborator added', { project });
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id/collaborators/:collaboratorId')
  async removeCollaborator(
    @CurrentUser() user: UserDocument,
    @Param('id') id: string,
    @Param('collaboratorId') collaboratorId: string,
    @Res() res: Response,
  ): Promise<void> {
    const project = await this.projectsService.removeCollaborator(
      id,
      user._id.toString(),
      collaboratorId,
    );
    return this.responseHelper.success(res, 'Collaborator removed', {
      project,
    });
  }
}
