import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { SelectorRule, SelectorRuleDocument } from '../schemas/selector-rule.schema';
import { PaginationRule, PaginationRuleDocument } from '../schemas/pagination-rule.schema';
import { DetailRule, DetailRuleDocument } from '../schemas/detail-rule.schema';
import { Project, ProjectDocument } from '../schemas/project.schema';

@Injectable()
export class RulesService {
  constructor(
    @InjectModel(SelectorRule.name)
    private selectorRuleModel: Model<SelectorRuleDocument>,
    @InjectModel(PaginationRule.name)
    private paginationRuleModel: Model<PaginationRuleDocument>,
    @InjectModel(DetailRule.name)
    private detailRuleModel: Model<DetailRuleDocument>,
    @InjectModel(Project.name)
    private projectModel: Model<ProjectDocument>,
  ) {}

  // Selector Rules
  async createSelectorRule(projectId: string, userId: string, ruleData: any): Promise<SelectorRuleDocument> {
    await this.verifyProjectAccess(projectId, userId);
    const rule = new this.selectorRuleModel({
      ...ruleData,
      projectId: new Types.ObjectId(projectId),
    });
    return await rule.save();
  }

  async getSelectorRules(projectId: string, userId: string): Promise<SelectorRuleDocument[]> {
    await this.verifyProjectAccess(projectId, userId);
    return await this.selectorRuleModel
      .find({ projectId: new Types.ObjectId(projectId) })
      .sort({ orderIndex: 1 })
      .exec();
  }

  async updateSelectorRule(id: string, userId: string, ruleData: any): Promise<SelectorRuleDocument> {
    const rule = await this.selectorRuleModel.findById(id).exec();
    if (!rule) throw new NotFoundException('Selector rule not found');
    await this.verifyProjectAccess(rule.projectId.toString(), userId);
    Object.assign(rule, ruleData);
    return await rule.save();
  }

  async deleteSelectorRule(id: string, userId: string): Promise<void> {
    const rule = await this.selectorRuleModel.findById(id).exec();
    if (!rule) throw new NotFoundException('Selector rule not found');
    await this.verifyProjectAccess(rule.projectId.toString(), userId);
    await rule.deleteOne();
  }

  // Pagination Rules
  async createOrUpdatePaginationRule(projectId: string, userId: string, ruleData: any): Promise<PaginationRuleDocument> {
    await this.verifyProjectAccess(projectId, userId);
    const rule = await this.paginationRuleModel.findOneAndUpdate(
      { projectId: new Types.ObjectId(projectId) },
      { ...ruleData, projectId: new Types.ObjectId(projectId) },
      { upsert: true, new: true },
    ).exec();
    return rule!;
  }

  async getPaginationRule(projectId: string, userId: string): Promise<PaginationRuleDocument | null> {
    await this.verifyProjectAccess(projectId, userId);
    return await this.paginationRuleModel
      .findOne({ projectId: new Types.ObjectId(projectId) })
      .exec();
  }

  async deletePaginationRule(projectId: string, userId: string): Promise<void> {
    await this.verifyProjectAccess(projectId, userId);
    await this.paginationRuleModel
      .deleteOne({ projectId: new Types.ObjectId(projectId) })
      .exec();
  }

  // Detail Rules
  async createOrUpdateDetailRule(projectId: string, userId: string, ruleData: any): Promise<DetailRuleDocument> {
    await this.verifyProjectAccess(projectId, userId);
    const rule = await this.detailRuleModel.findOneAndUpdate(
      { projectId: new Types.ObjectId(projectId) },
      { ...ruleData, projectId: new Types.ObjectId(projectId) },
      { upsert: true, new: true },
    ).exec();
    return rule!;
  }

  async getDetailRule(projectId: string, userId: string): Promise<DetailRuleDocument | null> {
    await this.verifyProjectAccess(projectId, userId);
    return await this.detailRuleModel
      .findOne({ projectId: new Types.ObjectId(projectId) })
      .exec();
  }

  async deleteDetailRule(projectId: string, userId: string): Promise<void> {
    await this.verifyProjectAccess(projectId, userId);
    await this.detailRuleModel
      .deleteOne({ projectId: new Types.ObjectId(projectId) })
      .exec();
  }

  private async verifyProjectAccess(projectId: string, userId: string): Promise<void> {
    const project = await this.projectModel.findById(projectId).exec();
    if (!project) {
      throw new NotFoundException('Project not found');
    }
    if (project.userId.toString() !== userId) {
      throw new ForbiddenException('Access denied');
    }
  }
}

