import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RulesController } from './rules.controller';
import { RulesService } from './rules.service';
import { SelectorRule, SelectorRuleSchema } from '../schemas/selector-rule.schema';
import { PaginationRule, PaginationRuleSchema } from '../schemas/pagination-rule.schema';
import { DetailRule, DetailRuleSchema } from '../schemas/detail-rule.schema';
import { Project, ProjectSchema } from '../schemas/project.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: SelectorRule.name, schema: SelectorRuleSchema },
      { name: PaginationRule.name, schema: PaginationRuleSchema },
      { name: DetailRule.name, schema: DetailRuleSchema },
      { name: Project.name, schema: ProjectSchema },
    ]),
  ],
  controllers: [RulesController],
  providers: [RulesService],
  exports: [RulesService],
})
export class RulesModule {}

