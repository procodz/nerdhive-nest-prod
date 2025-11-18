import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Project, Prisma } from '@prisma/client';
import { CreateProjectDto, UpdateProjectDto } from './dto/project.dto';

@Injectable()
export class ProjectsService {
  constructor(private prisma: PrismaService) {}

  async create(
    userId: string,
    createProjectDto: CreateProjectDto,
  ): Promise<Project> {
    const project = await this.prisma.project.create({
      data: {
        ...createProjectDto,
        userId,
      },
    });

    return project;
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    filters?: any,
  ): Promise<{
    projects: Project[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;
    const where = filters || {};

    const [projects, total] = await Promise.all([
      this.prisma.project.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              photoUrl: true,
            },
          },
          collaborators: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              photoUrl: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.project.count({ where }),
    ]);

    return {
      projects,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<Project> {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            photoUrl: true,
            bio: true,
            skills: true,
          },
        },
        collaborators: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            photoUrl: true,
          },
        },
      },
    });

    if (!project) {
      throw new NotFoundException(`Project with ID ${id} not found`);
    }

    // Increment view count
    await this.prisma.project.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
    });

    return project;
  }

  async findUserProjects(
    userId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<Project[]> {
    const skip = (page - 1) * limit;

    return this.prisma.project.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    });
  }

  async update(
    id: string,
    userId: string,
    updateProjectDto: UpdateProjectDto,
  ): Promise<Project> {
    const project = await this.prisma.project.findUnique({
      where: { id },
    });

    if (!project) {
      throw new NotFoundException(`Project with ID ${id} not found`);
    }

    // Check if user is the owner
    if (project.userId !== userId) {
      throw new ForbiddenException('You can only update your own projects');
    }

    return this.prisma.project.update({
      where: { id },
      data: updateProjectDto,
    });
  }

  async delete(id: string, userId: string): Promise<void> {
    const project = await this.prisma.project.findUnique({
      where: { id },
    });

    if (!project) {
      throw new NotFoundException(`Project with ID ${id} not found`);
    }

    // Check if user is the owner
    if (project.userId !== userId) {
      throw new ForbiddenException('You can only delete your own projects');
    }

    await this.prisma.project.delete({
      where: { id },
    });
  }

  async searchProjects(
    query: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<{ projects: Project[]; total: number }> {
    const skip = (page - 1) * limit;

    const searchWhere = {
      AND: [
        {
          OR: [
            { title: { contains: query, mode: 'insensitive' as Prisma.QueryMode } },
            { description: { contains: query, mode: 'insensitive' as Prisma.QueryMode } },
            { techStack: { has: query } },
            { tags: { has: query } },
          ],
        },
        { status: 'active' as any },
        { visibility: 'public' as any },
      ],
    };

    const [projects, total] = await Promise.all([
      this.prisma.project.findMany({
        where: searchWhere,
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              photoUrl: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.project.count({ where: searchWhere }),
    ]);

    return { projects, total };
  }

  async toggleLike(projectId: string): Promise<Project> {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      throw new NotFoundException(`Project with ID ${projectId} not found`);
    }

    // Increment like count
    return this.prisma.project.update({
      where: { id: projectId },
      data: { likeCount: { increment: 1 } },
    });
  }

  async addCollaborator(
    projectId: string,
    userId: string,
    collaboratorId: string,
  ): Promise<Project> {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
      include: { collaborators: true },
    });

    if (!project) {
      throw new NotFoundException(`Project with ID ${projectId} not found`);
    }

    // Check if user is the owner
    if (project.userId !== userId) {
      throw new ForbiddenException('Only project owner can add collaborators');
    }

    // Check if already a collaborator
    const isCollaborator = project.collaborators.some(
      (c) => c.id === collaboratorId,
    );

    if (isCollaborator) {
      throw new ForbiddenException('User is already a collaborator');
    }

    return this.prisma.project.update({
      where: { id: projectId },
      data: {
        collaborators: {
          connect: { id: collaboratorId },
        },
      },
      include: { collaborators: true },
    });
  }

  async removeCollaborator(
    projectId: string,
    userId: string,
    collaboratorId: string,
  ): Promise<Project> {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      throw new NotFoundException(`Project with ID ${projectId} not found`);
    }

    // Check if user is the owner
    if (project.userId !== userId) {
      throw new ForbiddenException(
        'Only project owner can remove collaborators',
      );
    }

    return this.prisma.project.update({
      where: { id: projectId },
      data: {
        collaborators: {
          disconnect: { id: collaboratorId },
        },
      },
      include: { collaborators: true },
    });
  }

  async getFeaturedProjects(limit: number = 10): Promise<Project[]> {
    return this.prisma.project.findMany({
      where: {
        isFeatured: true,
        status: 'active',
        visibility: 'public',
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            photoUrl: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }
}
