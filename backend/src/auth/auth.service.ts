import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

const MAX_FAILED_ATTEMPTS = 5;

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.usersService.findByPhone(dto.phoneNumber);
    if (existing) throw new ConflictException('Phone number already registered');

    const pinHash = await bcrypt.hash(dto.pin, 10);
    const user = await this.usersService.create({
      fullName: dto.fullName,
      phoneNumber: dto.phoneNumber,
      email: dto.email,
      pinHash,
    });

    return { message: 'Account created successfully', userId: user.id };
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByPhone(dto.phoneNumber);
    if (!user) throw new UnauthorizedException('Invalid credentials');

    if (user.status === 'locked')
      throw new ForbiddenException('Account locked due to too many failed attempts. Contact support.');
    if (user.status === 'frozen')
      throw new ForbiddenException('Account frozen. Contact support.');

    const pinValid = await bcrypt.compare(dto.pin, user.pinHash);
    if (!pinValid) {
      await this.usersService.incrementFailedAttempts(user.id);
      const updated = await this.usersService.findById(user.id);
      if (updated.failedPinAttempts >= MAX_FAILED_ATTEMPTS) {
        await this.usersService.lockAccount(user.id);
        throw new ForbiddenException('Too many failed attempts. Account locked.');
      }
      const remaining = MAX_FAILED_ATTEMPTS - updated.failedPinAttempts;
      throw new UnauthorizedException(`Invalid PIN. ${remaining} attempt(s) remaining.`);
    }

    await this.usersService.resetFailedAttempts(user.id);

    const token = this.jwtService.sign({
      sub: user.id,
      phoneNumber: user.phoneNumber,
      accountType: user.accountType,
    });

    const { pinHash, ...safeUser } = user;
    return { token, user: safeUser };
  }

  async getProfile(userId: string) {
    const user = await this.usersService.findById(userId);
    if (!user) throw new UnauthorizedException();
    const { pinHash, ...safeUser } = user;
    return safeUser;
  }
}
