import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
} from 'class-validator';
import { MimeKeys, MimeObj } from 'src/utils';

interface IsFileNameOptions {
  mime?: MimeKeys[];
  isAll?: boolean;
}

export function IsFileName(
  options: IsFileNameOptions,
  validationOptions?: ValidationOptions,
) {
  return function (object: object, propertyName: string) {
    return registerDecorator({
      async: true,
      name: 'isFileName',
      target: object.constructor,
      propertyName: propertyName,
      constraints: [],
      options: validationOptions,
      validator: {
        async validate(value: any, args: ValidationArguments) {
          const mimetype = 'image/' + value.split('.')[1];

          return validateFile(mimetype, options);
        },
      },
    });
  };
}

const validateFile = (mimetype: string, options: IsFileNameOptions) => {
  if (options.isAll) {
    const mimetypeValues = getMimetypeValues();
    if (!mimetypeValues.includes(mimetype)) {
      return false;
    }
  } else {
    const values = options?.mime.map((value) => MimeObj[value]);

    if (!values.includes(mimetype)) {
      return false;
    }
  }

  return true;
};

const getMimetypeValues = () => {
  const mimeValues: string[] = [];

  Object.values(MimeObj).forEach((mimeValue) => {
    if (Array.isArray(mimeValue)) {
      mimeValues.push(...mimeValue);
    } else {
      mimeValues.push(mimeValue);
    }
  });

  return mimeValues;
};
