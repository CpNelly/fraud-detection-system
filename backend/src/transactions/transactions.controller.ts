import { Controller, Post, Get, Body, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { TransactionsService } from './transactions.service';
import { SendMoneyDto } from './dto/send-money.dto';
import { CashOutDto } from './dto/cashout.dto';
import { DepositDto } from './dto/deposit.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Transactions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('transactions')
export class TransactionsController {
  constructor(private readonly service: TransactionsService) {}

  @Post('send')
  @ApiOperation({ summary: 'Send money to another user' })
  @ApiResponse({ status: 201, description: 'Transfer initiated — may require OTP' })
  @ApiResponse({ status: 403, description: 'Blocked by fraud detection' })
  send(@CurrentUser('id') userId: string, @Body() dto: SendMoneyDto) {
    return this.service.sendMoney(userId, dto);
  }

  @Post('cashout')
  @ApiOperation({ summary: 'Cash out funds from account' })
  @ApiResponse({ status: 201, description: 'Cash-out initiated — may require OTP' })
  @ApiResponse({ status: 403, description: 'Blocked by fraud detection' })
  cashOut(@CurrentUser('id') userId: string, @Body() dto: CashOutDto) {
    return this.service.cashOut(userId, dto);
  }

  @Post('deposit')
  @ApiOperation({ summary: 'Deposit funds into account' })
  @ApiResponse({ status: 201, description: 'Deposit completed' })
  deposit(@CurrentUser('id') userId: string, @Body() dto: DepositDto) {
    return this.service.deposit(userId, dto);
  }

  @Post('verify-otp')
  @ApiOperation({ summary: 'Verify OTP to complete a pending transaction' })
  @ApiResponse({ status: 201, description: 'Transaction completed successfully' })
  @ApiResponse({ status: 400, description: 'Invalid or expired OTP' })
  verifyOtp(@CurrentUser('id') userId: string, @Body() dto: VerifyOtpDto) {
    return this.service.verifyOtp(userId, dto);
  }

  @Get('history')
  @ApiOperation({ summary: 'Get transaction history for the authenticated user' })
  @ApiResponse({ status: 200, description: 'List of transactions (last 50)' })
  history(@CurrentUser('id') userId: string) {
    return this.service.getHistory(userId);
  }
}
