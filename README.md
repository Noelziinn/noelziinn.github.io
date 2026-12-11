# Portfólio — NoelZiinn Scott

Site estático em HTML5, CSS3 e JavaScript puro. Abrir `index.html` diretamente já funciona.

**Site publicado:** https://noelziinn.github.io/
**Repositório:** https://github.com/Noelziinn/noelziinn.github.io

## Estrutura

```
index.html          página principal
style.css           estilos, paleta e efeitos 3D
script.js           loader, tilt 3D, reveals e menu
assets/imagens/     imagens usadas no site
assets/referencias/ imagens de referência (não usadas no site)
fonts/              fonte Some Time Later
geradores/          scripts para gerar o recorte do about e a logo NS
```

## Hospedar no GitHub Pages

### 1. Crie o repositório

No GitHub, **New repository**:

- **Nome sugerido:** `portfolio`
  - Site final: `https://noelziinn.github.io/portfolio/`
- Se quiser o site no endereço raiz (`https://noelziinn.github.io/`), o repositório
  deve se chamar obrigatoriamente `noelziinn.github.io`.

Deixe como **Public** e não marque nada de README/licença (o repositório já vai ter arquivos).

### 2. Envie os arquivos

Pelo site do GitHub: **Add file → Upload files** e arraste **todo o conteúdo** da pasta
do projeto, mantendo as pastas `assets/`, `fonts/` e `geradores/`.

O arquivo `index.html` precisa ficar na raiz do repositório.

Ou pelo terminal, dentro da pasta do projeto:

```bash
git init
git add .
git commit -m "portfolio"
git branch -M main
git remote add origin https://github.com/Noelziinn/portfolio.git
git push -u origin main
```

### 3. Ative o Pages

No repositório: **Settings → Pages** (menu lateral).

Em **Build and deployment**:

- **Source:** `Deploy from a branch`
- **Branch:** `main`
- **Folder:** `/ (root)`
- Clique em **Save**

Após 1–2 minutos o site estará no endereço escolhido.

### 4. Atualizações

Sempre que mudar algo, envie os arquivos atualizados para o GitHub.
O site é publicado novamente em alguns segundos.

## Atenção

- O GitHub/Linux é **sensível a maiúsculas**: mantenha os nomes exatos
  (`NStore.png`, `linkB.png`, `favicon.png`, etc.). Se renomear, ajuste também o
  caminho no `index.html`.
- Não renomeie `index.html`.
- Os caminhos das imagens são relativos, então funcionam igual local e no ar.
- As fontes Dancing Script, Fredoka e Outfit vêm do Google Fonts (precisam de internet).
- Para usar domínio próprio, adicione um arquivo `CNAME` na raiz com o domínio e
  configure o DNS conforme a documentação do GitHub.
