export type FileIdDto = {
  fileId: string;
};

export type PresignFileDto = {
  contentType: string;
  sizeBytes: number;
  kind: 'avatar' | 'product-image';
};
