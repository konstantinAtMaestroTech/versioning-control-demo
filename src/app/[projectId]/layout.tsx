import Script from 'next/script'

export default function ProjectLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <>{children}</>
      <Script 
        src="https://developer.api.autodesk.com/modelderivative/v2/viewers/7.*/viewer3D.min.js"
        strategy="beforeInteractive"
      />
      <link 
        rel="stylesheet" 
        href="https://developer.api.autodesk.com/modelderivative/v2/viewers/7.*/style.min.css" 
        type="text/css"
      ></link>
    </>
  );
}
