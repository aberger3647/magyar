type PageTitleProps = {
  title: string;
};
export const PageTitle = ({ title }: PageTitleProps) => {
  return (
    <h1 className="scroll-m-20 pt-3 text-center font-display text-3xl font-semibold sm:text-4xl tracking-tight text-balance">
      {title}
    </h1>
  );
};
