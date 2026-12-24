import { forwardRef, Module } from '@nestjs/common';
import { CircleService } from '../services/circle.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CircleController } from '../controllers/circle.controller';
import { CirclePromoter, Circle, Function } from '../entities';
import { ProgramModule } from './program.module';
import { CircleConverter } from '../converters/circle.converter';
import { CircleWorkbookConverter } from '../converters/circle/circle.workbook.converter';
import { PromoterListConverter } from '../converters/promoter/promoter-list.converter';
import { PromoterModule } from './promoter.module';

@Module({
	imports: [
		TypeOrmModule.forFeature([
			Circle, 
			CirclePromoter,
			Function,
		]),
		forwardRef(() => ProgramModule),
		PromoterModule,
	],
	controllers: [CircleController],
	providers: [CircleService, CircleConverter, CircleWorkbookConverter, PromoterListConverter],
	exports: [CircleService, CircleConverter],
})
export class CircleModule {}
