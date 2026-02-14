import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { RulesService } from './rules.service';
// import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('rules')
@Controller('rules')
// @UseGuards(JwtAuthGuard)
export class RulesController {
  constructor(private readonly rulesService: RulesService) {}

  // Selector Rules
  @Post('selector')
  @ApiOperation({ summary: 'Create a selector rule' })
  async createSelectorRule(@Body() ruleData: any, @Request() req: any) {
    const userId = req.user?.id || 'temp-user-id';
    return await this.rulesService.createSelectorRule(ruleData.projectId, userId, ruleData);
  }

  @Get('selector/:projectId')
  @ApiOperation({ summary: 'Get all selector rules for a project' })
  async getSelectorRules(@Param('projectId') projectId: string, @Request() req: any) {
    const userId = req.user?.id || 'temp-user-id';
    return await this.rulesService.getSelectorRules(projectId, userId);
  }

  @Put('selector/:id')
  @ApiOperation({ summary: 'Update a selector rule' })
  async updateSelectorRule(@Param('id') id: string, @Body() ruleData: any, @Request() req: any) {
    const userId = req.user?.id || 'temp-user-id';
    return await this.rulesService.updateSelectorRule(id, userId, ruleData);
  }

  @Delete('selector/:id')
  @ApiOperation({ summary: 'Delete a selector rule' })
  async deleteSelectorRule(@Param('id') id: string, @Request() req: any) {
    const userId = req.user?.id || 'temp-user-id';
    await this.rulesService.deleteSelectorRule(id, userId);
    return { message: 'Selector rule deleted successfully' };
  }

  // Pagination Rules
  @Post('pagination')
  @ApiOperation({ summary: 'Create or update pagination rule' })
  async createOrUpdatePaginationRule(@Body() ruleData: any, @Request() req: any) {
    const userId = req.user?.id || 'temp-user-id';
    return await this.rulesService.createOrUpdatePaginationRule(ruleData.projectId, userId, ruleData);
  }

  @Get('pagination/:projectId')
  @ApiOperation({ summary: 'Get pagination rule for a project' })
  async getPaginationRule(@Param('projectId') projectId: string, @Request() req: any) {
    const userId = req.user?.id || 'temp-user-id';
    return await this.rulesService.getPaginationRule(projectId, userId);
  }

  @Delete('pagination/:projectId')
  @ApiOperation({ summary: 'Delete pagination rule' })
  async deletePaginationRule(@Param('projectId') projectId: string, @Request() req: any) {
    const userId = req.user?.id || 'temp-user-id';
    await this.rulesService.deletePaginationRule(projectId, userId);
    return { message: 'Pagination rule deleted successfully' };
  }

  // Detail Rules
  @Post('detail')
  @ApiOperation({ summary: 'Create or update detail rule' })
  async createOrUpdateDetailRule(@Body() ruleData: any, @Request() req: any) {
    const userId = req.user?.id || 'temp-user-id';
    return await this.rulesService.createOrUpdateDetailRule(ruleData.projectId, userId, ruleData);
  }

  @Get('detail/:projectId')
  @ApiOperation({ summary: 'Get detail rule for a project' })
  async getDetailRule(@Param('projectId') projectId: string, @Request() req: any) {
    const userId = req.user?.id || 'temp-user-id';
    return await this.rulesService.getDetailRule(projectId, userId);
  }

  @Delete('detail/:projectId')
  @ApiOperation({ summary: 'Delete detail rule' })
  async deleteDetailRule(@Param('projectId') projectId: string, @Request() req: any) {
    const userId = req.user?.id || 'temp-user-id';
    await this.rulesService.deleteDetailRule(projectId, userId);
    return { message: 'Detail rule deleted successfully' };
  }
}

