// Load the renderer and embedded fonts only when a writer requests a PDF.
importScripts('./pdfmake.min.js', './vfs_fonts.js')
self.onunhandledrejection = e => self.postMessage({error:true})
self.onmessage = ({data:{title,author,content}}) => {
  const doc = {
    info:{title,author,creator:'Quill Book Studio'},
    pageSize:'A4',pageMargins:[64,68,64,66],
    defaultStyle:{font:'Roboto',fontSize:11.5,lineHeight:1.45,color:'#202b3b'},
    footer:(page,pages)=>page===1 ? null : {
      text:page+'   /   '+pages, alignment:'center',fontSize:9,color:'#66717f',margin:[0,16]
    },
    content:[
      {text:'Q U I L L',alignment:'center',color:'#966b33',fontSize:10,margin:[0,160,0,24]},
      {text:title,fontSize:32,bold:true,alignment:'center',lineHeight:1.15},
      {text:author,fontSize:15,alignment:'center',margin:[0,26,0,0]},
      ...content
    ]
  }
  self.pdfMake.createPdf(doc).getBuffer(bytes=>self.postMessage({bytes}))
}
