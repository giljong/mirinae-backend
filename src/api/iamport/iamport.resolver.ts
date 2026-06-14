import { Args, Query, Resolver } from '@nestjs/graphql';
import { GetAuthInfoByImpUidOutput } from './dto/output';
import { IamportService } from './iamport.service';

@Resolver()
export class IamportResolver {
  constructor(private readonly iamportService: IamportService) {}

  // @Query(() => GetAuthInfoByImpUidOutput, {
  //   description: 'imp_uid로 인증 정보 조회',
  // })
  // getAuthInfoByImpUid(@Args('impUid') impUid: string) {
  //   return this.iamportService.getAuthInfoByImpUid(impUid);
  // }
}
