import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly repo: Repository<User>,
  ) {}

  findByPhone(phoneNumber: string): Promise<User | null> {
    return this.repo.findOne({ where: { phoneNumber } });
  }

  findById(id: string): Promise<User | null> {
    return this.repo.findOne({ where: { id } });
  }

  create(data: Partial<User>): Promise<User> {
    return this.repo.save(this.repo.create(data));
  }

  async incrementFailedAttempts(id: string): Promise<void> {
    await this.repo.increment({ id }, 'failedPinAttempts', 1);
  }

  async resetFailedAttempts(id: string): Promise<void> {
    await this.repo.update(id, { failedPinAttempts: 0 });
  }

  async lockAccount(id: string): Promise<void> {
    await this.repo.update(id, { status: 'locked' });
  }

  async updateBalance(id: string, newBalance: number): Promise<void> {
    await this.repo.update(id, { balance: newBalance });
  }
}
