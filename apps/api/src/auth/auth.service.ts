import { hash, verify } from 'argon2'
import { ConfigService } from '@nestjs/config'
import {
	ConflictException,
	Injectable,
	Logger,
	NotFoundException,
	UnauthorizedException,
} from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import type { Request, Response } from 'express'

import { RegisterRequestDto } from './dto/register.dto'
import { PrismaService } from '../../prisma/prisma.service'
import type { JwtPayload } from './interfaces/jwt.interface'
import { LoginRequestDto } from './dto/login.dto'
import { isDev } from 'src/utils/is-dev.util'
import { parseTTLToMs } from 'src/utils/ms.util'
import { RedisService } from 'src/common/redis/redis.service'
import { MailService } from 'src/mail/mail.service'

@Injectable()
export class AuthService {
	private readonly JWT_ACCESS_TOKEN_TTL: string
	private readonly JWT_REFRESH_TOKEN_TTL: string
	private readonly COOKIE_DOMAIN: string
	private readonly logger = new Logger(AuthService.name)

	constructor(
		private readonly prismaService: PrismaService,
		private readonly configService: ConfigService,
		private readonly jwtService: JwtService,
		private readonly redisService: RedisService,
		private readonly mailService: MailService,
	) {
		this.JWT_ACCESS_TOKEN_TTL =
			this.configService.getOrThrow<string>('JWT_ACCESS_TOKEN_TTL')
		this.JWT_REFRESH_TOKEN_TTL = this.configService.getOrThrow<string>(
			'JWT_REFRESH_TOKEN_TTL',
		)
		this.COOKIE_DOMAIN = this.configService.getOrThrow<string>('COOKIE_DOMAIN')
	}

	async register(res: Response, dto: RegisterRequestDto) {
		const { name, email, password } = dto

		const existUser = await this.prismaService.user.findUnique({
			where: {
				email,
			},
		})

		if (existUser) {
			throw new ConflictException('Пользователь с таким email уже существует')
		}

		const user = await this.prismaService.user.create({
			data: {
				name,
				email,
				password: await hash(password),
			},
		})

		// Отправка письма не должна блокировать ответ регистрации:
		// SMTP может быть недоступен, медленно отвечать или зависнуть.
		// Логируем ошибку, но пользователю отдаём успех сразу.
		void this.mailService.sendWelcomeEmail(user.email, user.name).catch((error) => {
			this.logger.error('Не удалось отправить письмо приветствия', error)
		})

		return await this.auth(res, user.id)
	}

	async login(res: Response, dto: LoginRequestDto) {
		const { email, password } = dto

		const user = await this.prismaService.user.findUnique({
			where: {
				email,
			},
			select: {
				id: true,
				password: true,
			},
		})

		if (!user) {
			throw new NotFoundException('Пользователь не найден')
		}

		const isPasswordValid = await verify(user.password, password)

		if (!isPasswordValid) {
			throw new NotFoundException('Пользователь не найден')
		}

		return await this.auth(res, user.id)
	}

	async refresh(req: Request, res: Response) {
		const refreshToken: string = req.cookies['refreshToken']

		if (!refreshToken) {
			throw new UnauthorizedException('Недействительный refresh-токен')
		}

		let payload: JwtPayload
		try {
			payload = await this.jwtService.verifyAsync(refreshToken)
		} catch {
			throw new UnauthorizedException('Недействительный refresh-токен')
		}

		const storedRefreshToken = await this.redisService.getRefreshToken(payload.id)

		if (!storedRefreshToken || storedRefreshToken !== refreshToken) {
			throw new UnauthorizedException('Недействительный refresh-токен')
		}

		const user = await this.prismaService.user.findUnique({
			where: {
				id: payload.id,
			},
			select: {
				id: true,
			},
		})

		if (!user) {
			throw new NotFoundException('Пользователь не найден')
		}

		return await this.auth(res, user.id)
	}

	async logout(req: Request, res: Response) {
		const refreshToken: string = req.cookies['refreshToken']

		if (refreshToken) {
			const payload: JwtPayload = this.jwtService.decode(refreshToken)
			if (payload?.id) {
				await this.redisService.deleteRefreshToken(payload.id)
			}
		}

		this.setCookie(res, 'refreshToken', '', new Date(0), '/')
		this.setCookie(res, 'accessToken', '', new Date(0), '/')

		return { message: 'Пользователь успешно вышел', success: true }
	}

	async validateUser(userId: string) {
		const user = await this.prismaService.user.findUnique({
			where: {
				id: userId,
			},
		})

		if (!user) {
			throw new NotFoundException('Пользователь не найден')
		}

		return user
	}

	private async auth(res: Response, userId: string) {
		const { accessToken, refreshToken } = this.generateTokens(userId)

		await this.redisService.setRefreshToken(userId, refreshToken)

		this.setCookie(
			res,
			'refreshToken',
			refreshToken,
			new Date(Date.now() + parseTTLToMs(this.JWT_REFRESH_TOKEN_TTL)),
			'/',
		)

		this.setCookie(
			res,
			'accessToken',
			accessToken,
			new Date(Date.now() + parseTTLToMs(this.JWT_ACCESS_TOKEN_TTL)),
			'/',
		)

		return { message: 'Пользователь успешно вошёл', success: true }
	}

	private generateTokens(userId: string) {
		const payload: JwtPayload = { id: userId }

		const accessToken = this.jwtService.sign(payload, {
			expiresIn: parseTTLToMs(this.JWT_ACCESS_TOKEN_TTL) / 1000,
		})

		const refreshToken = this.jwtService.sign(payload, {
			expiresIn: parseTTLToMs(this.JWT_REFRESH_TOKEN_TTL) / 1000,
		})

		return { accessToken, refreshToken }
	}

	private setCookie(
		res: Response,
		name: string,
		value: string,
		expires: Date,
		path = '/',
	) {
		const dev = isDev(this.configService)
		res.cookie(name, value, {
			httpOnly: true,
			secure: !dev,
			sameSite: dev ? 'lax' : 'strict',
			// В локальной сети браузер привязывает cookie к адресу, по которому открыт dev-сервер.
			domain: dev && this.COOKIE_DOMAIN === 'localhost' ? undefined : this.COOKIE_DOMAIN,
			expires,
			path,
		})
	}
}
