import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Project, ProjectDocument } from './schemas/project.schema';
import { CreateProjectDto, UpdateProjectDto } from './dto/project.dto';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectModel(Project.name) private projectModel: Model<ProjectDocument>,
  ) {}

  async create(
    userId: string,
    createProjectDto: CreateProjectDto,
  ): Promise<ProjectDocument> {
    const project = new this.projectModel({
      ...createProjectDto,
      userId,
    });

    return project.save();
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    filters?: any,
  ): Promise<{
    projects: ProjectDocument[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;
    const query = filters || {};

    const [projects, total] = await Promise.all([
      this.projectModel
        .find(query)
        .populate('userId', 'firstName lastName email photoUrl')
        .populate('collaborators', 'firstName lastName photoUrl')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.projectModel.countDocuments(query),
    ]);

    return {
      projects,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<ProjectDocument> {
    const project = await this.projectModel
      .findById(id)
      .populate('userId', 'firstName lastName email photoUrl bio skills')
      .populate('collaborators', 'firstName lastName photoUrl');

    if (!project) {
      throw new NotFoundException(`Project with ID ${id} not found`);
    }

    // Increment view count
    project.viewCount += 1;
    await project.save();

    return project;
  }

  async findUserProjects(
    userId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<ProjectDocument[]> {
    const skip = (page - 1) * limit;

    return this.projectModel
      .find({ userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .exec();
  }

  async update(
    id: string,
    userId: string,
    updateProjectDto: UpdateProjectDto,
  ): Promise<ProjectDocument> {
    const project = await this.projectModel.findById(id);

    if (!project) {
      throw new NotFoundException(`Project with ID ${id} not found`);
    }

    // Check if user is the owner
    if (project.userId.toString() !== userId) {
      throw new ForbiddenException('You can only update your own projects');
    }

    Object.assign(project, updateProjectDto);
    return project.save();
  }

  async delete(id: string, userId: string): Promise<void> {
    const project = await this.projectModel.findById(id);

    if (!project) {
      throw new NotFoundException(`Project with ID ${id} not found`);
    }

    // Check if user is the owner
    if (project.userId.toString() !== userId) {
      throw new ForbiddenException('You can only delete your own projects');
    }

    await this.projectModel.findByIdAndDelete(id);
  }

  async searchProjects(
    query: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<{ projects: ProjectDocument[]; total: number }> {
    const skip = (page - 1) * limit;

    const searchQuery = {
      $or: [
        { title: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } },
        { techStack: { $in: [new RegExp(query, 'i')] } },
        { tags: { $in: [new RegExp(query, 'i')] } },
      ],
      status: 'published',
      visibility: 'public',
    };

    const [projects, total] = await Promise.all([
      this.projectModel
        .find(searchQuery)
        .populate('userId', 'firstName lastName photoUrl')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.projectModel.countDocuments(searchQuery),
    ]);

    return { projects, total };
  }

  async toggleLike(projectId: string): Promise<ProjectDocument> {
    const project = await this.projectModel.findById(projectId);

    if (!project) {
      throw new NotFoundException(`Project with ID ${projectId} not found`);
    }

    // Toggle like logic (you may want to track individual likes in a separate collection)
    project.likeCount += 1;
    return project.save();
  }

  async addCollaborator(
    projectId: string,
    userId: string,
    collaboratorId: string,
  ): Promise<ProjectDocument> {
    const project = await this.projectModel.findById(projectId);

    if (!project) {
      throw new NotFoundException(`Project with ID ${projectId} not found`);
    }

    // Check if user is the owner
    if (project.userId.toString() !== userId) {
      throw new ForbiddenException('Only project owner can add collaborators');
    }

    // Check if already a collaborator
    if (project.collaborators.includes(collaboratorId as any)) {
      throw new ForbiddenException('User is already a collaborator');
    }

    project.collaborators.push(collaboratorId as any);
    return project.save();
  }

  async removeCollaborator(
    projectId: string,
    userId: string,
    collaboratorId: string,
  ): Promise<ProjectDocument> {
    const project = await this.projectModel.findById(projectId);

    if (!project) {
      throw new NotFoundException(`Project with ID ${projectId} not found`);
    }

    // Check if user is the owner
    if (project.userId.toString() !== userId) {
      throw new ForbiddenException(
        'Only project owner can remove collaborators',
      );
    }

    project.collaborators = project.collaborators.filter(
      (c) => c.toString() !== collaboratorId,
    );

    return project.save();
  }

  async getFeaturedProjects(limit: number = 10): Promise<ProjectDocument[]> {
    return this.projectModel
      .find({ isFeatured: true, status: 'published', visibility: 'public' })
      .populate('userId', 'firstName lastName photoUrl')
      .sort({ createdAt: -1 })
      .limit(limit)
      .exec();
  }
}
