export const printPopUp = (title: string, url: string) => {
  return window.open(
    url,
    `${title}`,
    'width=1250,height=500,top=100,left=150,status=1,toolbar=1,menubar=1'
  );
};
