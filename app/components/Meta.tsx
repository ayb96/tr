export const Meta = ({ title, description }: { title: string; description: string }) => {
  return (
    <head>
      <title>{title}</title>
      <meta content={description} name='description' />
    </head>
  );
};
