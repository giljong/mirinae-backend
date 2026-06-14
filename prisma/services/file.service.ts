import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import { extname, basename } from 'path';
import { v4 as uuidv4 } from 'uuid';
import {
  CompleteMultipartUploadCommandOutput,
  GetObjectCommandOutput,
  PutObjectCommandInput,
  S3,
} from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';

export interface IFileUpload {
  uploadAdvertisementTempImages: () => void;
}

export class FileService implements IFileUpload {
  private getClient() {
    const s3 = new S3({
      region: process.env.AWS_S3_REGION,
      credentials: {
        accessKeyId: process.env.AWS_S3_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_S3_SECRET_ACCESS_KEY,
      },
    });

    return s3;
  }

  // 임시 광고 이미지 s3에 업로드
  public async uploadAdvertisementTempImages() {
    try {
      const Bucket = process.env.ADVERTISEMENT_IMAGES_BUCKET;

      const dir = `prisma/temp/images/advertisement`;

      const isExist = fs.existsSync(dir);
      if (!isExist) {
        return;
      }

      const files = fs.readdirSync(dir);

      const readFiles = [];

      for (let i = 0, len = files.length; i < len; i++) {
        const file = fs.readFileSync(`${dir}/${files[i]}`);

        try {
          await this.getFile(Bucket, files[i]);

          console.log(`${files[i]} 이미지 s3에 존재함`);
        } catch (e) {
          console.log(`${files[i]} 이미지가 s3에 존재하지 않음`);

          readFiles.push(this.uploadFile(file, files[i], Bucket, true));
        }
      }

      await Promise.all([...readFiles]);
    } catch (e) {
      throw Error(e);
    }
  }

  // 임시 제휴사 이미지 s3에 업로드
  public async uploadPartnershipTempImages() {
    try {
      const Bucket = process.env.PARTNERSHIP_IMAGES_BUCKET;

      const dir = `prisma/temp/images/partnership`;

      const isExist = fs.existsSync(dir);
      if (!isExist) {
        return;
      }

      const files = fs.readdirSync(dir);

      const readFiles = [];

      for (let i = 0, len = files.length; i < len; i++) {
        const file = fs.readFileSync(`${dir}/${files[i]}`);

        try {
          await this.getFile(Bucket, files[i]);

          console.log(`${files[i]} 이미지 s3에 존재함`);
        } catch (e) {
          console.log(`${files[i]} 이미지가 s3에 존재하지 않음`);

          readFiles.push(this.uploadFile(file, files[i], Bucket, true));
        }
      }

      await Promise.all([...readFiles]);
    } catch (e) {
      throw Error(e);
    }
  }

  // 파일 가져오기
  private async getFile(
    Bucket: string,
    Key: string,
  ): Promise<GetObjectCommandOutput> {
    return new Promise((resolve, reject) => {
      const client = this.getClient();

      const params = {
        Bucket,
        Key,
      };

      client.getObject(params, (err, data) => {
        if (err) {
          reject(err);
        } else {
          resolve(data);
        }
      });
    });
  }

  // 파일 업로드
  private async uploadFile(
    dataBuffer: Buffer,
    filename: string,
    Bucket: string,
    isNotSetNewName?: boolean, // 파일명 새이름으로 설정 안할지 여부
  ): Promise<CompleteMultipartUploadCommandOutput> {
    const client = this.getClient();

    const fileExtName = extname(filename).toLowerCase();
    let Key = `${uuidv4()}${fileExtName}`;
    if (isNotSetNewName) {
      Key = `${filename}${fileExtName}`;
    }

    const params: PutObjectCommandInput = {
      Bucket,
      Body: dataBuffer,
      Key,
    };

    const upload = new Upload({ client, params });

    return upload.done();
  }
}
