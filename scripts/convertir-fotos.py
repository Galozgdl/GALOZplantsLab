# Convierte las fotos originales a public/img/plantas/<slug>-<etapa>-<n>.webp (900x1125, 4:5).
# Uso: python3 scripts/convertir-fotos.py scripts/mapa-fotos.json public/img/plantas
# Las originales (01.jpg ... 67.png) NO están en el repo: viven en los archivos del proyecto
# (galoz-plants-lab/fotos/originales/). Ajusta O y U a donde las tengas.
# OJO: borra el contenido de la carpeta destino antes de regenerar.
import json, os, sys
from PIL import Image, ImageOps
O='/mnt/project-files/galoz-plants-lab/fotos/originales/'
U={'n1':O+'65.png','n2':O+'66.png','n3':O+'67.png'}  # Odora Batik, Balloon Heart Pink, Black Velvet Pink
M=json.load(open(sys.argv[1])); dst=sys.argv[2]
for f in os.listdir(dst): os.remove(os.path.join(dst,f))
for slug, etapas in M.items():
  for et, nums in etapas.items():
    for i,n in enumerate(nums,1):
      src=U[n] if n in U else O+f'{int(n):02d}.jpg'
      im=ImageOps.exif_transpose(Image.open(src)).convert('RGB')
      im=ImageOps.fit(im,(900,1125),method=Image.LANCZOS,centering=(0.5,0.45))
      im.save(f'{dst}/{slug}-{et}-{i}.webp','WEBP',quality=78)
print(len(os.listdir(dst)))
