import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from '../dto/create-project.dto';
import { UpdateProjectDto } from '../dto/update-project.dto';
// import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('projects')
@Controller('projects')
// @UseGuards(JwtAuthGuard)
// @ApiBearerAuth()
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new project' })
  async create(@Body() createProjectDto: CreateProjectDto, @Request() req: any) {
    // TODO: Get userId from JWT token
    const userId = req.user?.id || 'temp-user-id'; // Temporary
    return await this.projectsService.create(userId, createProjectDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all projects for the current user' })
  async findAll(@Request() req: any) {
    const userId = req.user?.id || 'temp-user-id'; // Temporary
    return await this.projectsService.findAll(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a project by ID' })
  async findOne(@Param('id') id: string, @Request() req: any) {
    const userId = req.user?.id || 'temp-user-id'; // Temporary
    return await this.projectsService.findOne(id, userId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a project' })
  async update(
    @Param('id') id: string,
    @Body() updateProjectDto: UpdateProjectDto,
    @Request() req: any,
  ) {
    const userId = req.user?.id || 'temp-user-id'; // Temporary
    return await this.projectsService.update(id, userId, updateProjectDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a project' })
  async remove(@Param('id') id: string, @Request() req: any) {
    const userId = req.user?.id || 'temp-user-id'; // Temporary
    await this.projectsService.remove(id, userId);
    return { message: 'Project deleted successfully' };
  }
}

