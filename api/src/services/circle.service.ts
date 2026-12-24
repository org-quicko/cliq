import {
	BadRequestException,
	forwardRef,
	Inject,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsRelations, DataSource, FindOptionsWhere, ILike } from 'typeorm';
import { AddPromoterToCircleDto, CreateCircleDto, SwitchCircleDto, UpdateCircleDto } from '../dtos';
import { Circle, CirclePromoter, Function } from '../entities';
import { memberRoleEnum } from '../enums';
import { ProgramService } from './program.service';
import { CircleConverter } from '../converters/circle.converter';
import { PromoterListConverter } from '../converters/promoter/promoter-list.converter';
import { CircleWorkbookConverter } from '../converters/circle/circle.workbook.converter';
import { QueryOptionsInterface } from '../interfaces/queryOptions.interface';
import { defaultQueryOptions } from '../constants';
import { buildPrefixTsQuery } from '../utils';
import winston from 'winston';
import { LoggerFactory } from '@org-quicko/core';

@Injectable()
export class CircleService {
	private logger: winston.Logger = LoggerFactory.getLogger(CircleService.name);
	constructor(
		@InjectRepository(Circle)
		private readonly circleRepository: Repository<Circle>,
		@InjectRepository(CirclePromoter)
		private readonly circlePromoterRepository: Repository<CirclePromoter>,
		@InjectRepository(Function)
		private readonly functionRepository: Repository<Function>,

		@Inject(forwardRef(() => ProgramService))
		private programService: ProgramService,

		private circleConverter: CircleConverter,
		private promoterListConverter: PromoterListConverter,
		private circleWorkbookConverter: CircleWorkbookConverter,

		private datasource: DataSource,

	) { }

	/**
	 * Create circle
	 */
	async createCircle(programId: string, body: CreateCircleDto) {
		this.logger.info('START: createCircle service');

		const programResult = await this.programService.getProgram(programId);

		if (!programResult) {
			this.logger.warn(
				`Failed to get Program ${programId} for creating circle.`,
			);
			throw new BadRequestException(
				`Failed to get Program ${programId} for creating circle.`,
			);
		}

		const circleEntity = this.circleRepository.create({
			name: body.name,
			isDefaultCircle: body?.isDefaultCircle,
			program: {
				programId,
			},
		});

		const savedCircle = await this.circleRepository.save(circleEntity);

		this.logger.info('END: createCircle service');
		return this.circleConverter.convert(savedCircle);
	}

	/**
	 * Get all circles
	 */
	async getAllCircles(
		programId: string,
		name: string | undefined,
		skip: number = 0,
		take: number = 10,
	) {
		this.logger.info('START: getAllCircles service');

		const whereClause: FindOptionsWhere<Circle> = {
			program: { programId },
			...(name && { name: ILike(`%${name}%`) }),
		};

		const [circles, totalCount] = await this.circleRepository.findAndCount({
			where: whereClause,
			relations: { circlePromoters: true },
			skip,
			take,
		});

		const workbook = this.circleWorkbookConverter.convert(
			circles,
			skip,
			take,
			totalCount,
		);

		this.logger.info('END: getAllCircles service');
		return workbook;
	}

	/**
	 * Add promoters
	 */
	async addPromoters(circleId: string, body: AddPromoterToCircleDto) {
		this.logger.info('START: addPromoter service');
		const circle = await this.circleRepository.find({
			where: {
				circleId,
			},
		});

		if (!circle) {
			this.logger.warn(
				`Failed to get Circle ${circleId} for adding promoter.`,
			);
			throw new BadRequestException(
				`Failed to get Circle ${circleId} for adding promoter.`,
			);
		}

		await Promise.all(
			body.promoters.map((id: string) => {
				const entity = this.circlePromoterRepository.create({
					circle: { circleId },
					promoter: { promoterId: id },
				});
				return this.circlePromoterRepository.save(entity);
			}),
		);
		this.logger.info('END: addPromoter service');
	}

	/**
	 * Get all Promoters
	 */
	async getAllPromoters(
		programId: string,
		circleId: string,
		query?: string,
		queryOptions: QueryOptionsInterface = defaultQueryOptions,
	) {
		this.logger.info('START: getAllPromoters service');

		const qb = this.circlePromoterRepository
			.createQueryBuilder('cp')
			.innerJoin('cp.circle', 'circle')
			.innerJoinAndSelect('cp.promoter', 'promoter')
			.leftJoinAndSelect(
				'promoter.promoterMembers',
				'pm',
				'pm.role = :adminRole',
				{ adminRole: memberRoleEnum.ADMIN },
			)
			.leftJoinAndSelect('pm.member', 'member')
			.where('circle.circleId = :circleId', { circleId })
			.andWhere('circle.programId = :programId', { programId });

		if (query) {
			const tsQuery = buildPrefixTsQuery(query);
			qb.andWhere(
				`(promoter.search_vector @@ to_tsquery('simple', :tsQuery) OR member.search_vector @@ to_tsquery('simple', :tsQuery))`,
				{ tsQuery },
			);
		}

		const [circlePromoters, totalCount] = await qb
			.skip(queryOptions.skip)
			.take(queryOptions.take)
			.getManyAndCount();

		const promoters = circlePromoters.map((cp) => cp.promoter);
		const adminEmailMap = new Map<string, string | undefined>();
		circlePromoters.forEach((cp) => {
			adminEmailMap.set(cp.promoter.promoterId, cp.promoter.promoterMembers?.[0]?.member?.email);
		});

		this.logger.info('END: getAllPromoters service');
		return this.promoterListConverter.convert(promoters, queryOptions.skip, queryOptions.take, totalCount, adminEmailMap);
	}

	/**
	 * Get circle
	 */
	async getCircle(circleId: string) {
		this.logger.info('START: getCircle service');
		const circle = await this.circleRepository.findOne({
			where: {
				circleId,
			},
		});

		if (!circle) {
			this.logger.warn(`Failed to get circle ${circleId}`);
			throw new NotFoundException(
				`Failed to get circle for circle_id: ${circleId}`,
			);
		}

		const circleDto = this.circleConverter.convert(circle);
		this.logger.info('END: getCircle service');
		return circleDto;
	}

	/**
	 * Get circle
	 */
	async getCircleEntity(
		circleId: string,
		relations?: FindOptionsRelations<Circle>,
	) {
		this.logger.info('START: getCircleEntity service');
		const circle = await this.circleRepository.findOne({
			where: {
				circleId,
			},
			relations,
		});

		if (!circle) {
			this.logger.warn(`Failed to get circle ${circleId}`);
			throw new NotFoundException(
				`Failed to get circle for circle_id: ${circleId}`,
			);
		}

		this.logger.info('END: getCircleEntity service');
		return circle;
	}

	async circleExists(programId: string, circleId: string) {
		this.logger.info('START: circleExists service');

		const circleResult = await this.circleRepository.findOne({
			where: {
				programId,
				circleId,
			}
		});
		const exists = circleResult !== null;

		this.logger.info('END: circleExists service');
		return exists;
	}

	async updateCircle(circleId: string, body: UpdateCircleDto) {
		this.logger.info('START: updateCircle service');

		const circle = await this.circleRepository.findOne({
			where: {
				circleId
			}
		});

		if (!circle) {
			throw new NotFoundException(`Error. Circle ${circleId} not found.`);
		}

		await this.circleRepository.update(circleId, body);

		this.logger.info('END: updateCircle service');
	}

	/**
	 * Delete circle
	 */
	async deleteCircle(circleId: string) {
		this.logger.info('START: deleteCircle service');

		const hasPromoters = await this.circlePromoterRepository.existsBy({ circleId });
		const hasFunctions = await this.functionRepository.existsBy({ circle: { circleId } });
		if (hasPromoters || hasFunctions) {
			this.logger.error(`Error. Cannot delete circle ${circleId} because it still has promoters or functions.`);
			throw new BadRequestException(
				`Error. Cannot delete circle because it still has promoters or functions. Remove them first.`,
			);
		}

		await this.circleRepository.delete({
			circleId,
		});
		this.logger.info('END: deleteCircle service');
	}

	/**
	 * Remove promoter
	 */
	async removePromoter(circleId: string, promoterId: string) {
		this.logger.info('START: removePromoter service');
		const circlePromoter = await this.circlePromoterRepository.findOne({
			where: {
				circle: {
					circleId,
				},
				promoter: {
					promoterId,
				},
			},
		});

		if (!circlePromoter) {
			this.logger.error(
				`Error. Relation between circle and promoter not found.`,
			);
			throw new BadRequestException(
				`Error. Relation between circle and promoter not found.`,
			);
		}

		await this.circlePromoterRepository.remove(circlePromoter);
		this.logger.info('END: removePromoter service');
	}

	async promoterExistsInCircle(circleId: string, promoterId: string) {
		this.logger.info('START: promoterExistsInCircle service');

		const circleResult = await this.circlePromoterRepository.findOne({
			where: {
				circle: {
					circleId,
				},
				promoter: {
					promoterId,
				},
			},
		});

		const exists = circleResult !== null;

		this.logger.info('END: promoterExistsInCircle service');
		return exists;
	}

	async switchPromoterCircle(switchCircleDto: SwitchCircleDto) {
		this.logger.info('START: switchPromoterCircle service');
		try {
			return this.datasource.transaction(async (manager) => {
				const circlePromoterRepository = manager.getRepository(CirclePromoter);

				// remove relation from old circle -> DO NOT use delete(), use remove(), the latter respects relations
				const circlePromoter = await circlePromoterRepository.findOne({
					where: {
						circle: {
							circleId: switchCircleDto.currentCircleId,
						},
						promoter: {
							promoterId: switchCircleDto.promoterId,
						},
					},
				});

				if (!circlePromoter) {
					this.logger.error(
						`Error. Relation between circle and promoter not found.`,
					);
					throw new BadRequestException(
						`Error. Relation between circle and promoter not found.`,
					);
				}

				await circlePromoterRepository.remove(circlePromoter);

				// add relation to new circle
				const newCirclePromoter = circlePromoterRepository.create({
					circle: {
						circleId: switchCircleDto.targetCircleId,
					},
					promoter: {
						promoterId: switchCircleDto.promoterId,
					},
				});

				await this.circlePromoterRepository.save(newCirclePromoter);

				this.logger.info('END: switchPromoterCircle service');
			});
		} catch (error) {
			if (error instanceof Error) {
				this.logger.error(
					`Error. Failed to switch promoter circle. Message: ${error.message}`,
				);
			}
		}
	}
}
