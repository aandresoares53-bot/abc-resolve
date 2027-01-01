export const metadata = { title: 'Privacidade — Cifra Celeste' };

export default function Privacidade() {
  return (
    <main>
      <h2>Política de privacidade</h2>
      <div className="panel">
        <p>Pedimos nome, data, hora e cidade de nascimento apenas para calcular o seu mapa e os seus números.</p>
        <p>Na degustação gratuita esses dados são processados e não são guardados.</p>
        <p>Na compra, eles ficam armazenados para liberar o relatório: por 7 dias enquanto o pagamento está pendente ou recusado e por 30 dias após a aprovação; depois disso deixam de ser acessíveis e são apagados na conferência seguinte dos pedidos. O nome, o produto e o código do pedido são enviados ao responsável pelo site, via Telegram, para conferir o PIX.</p>
        <p>Não vendemos seus dados. A hospedagem é feita na Vercel, que pode registrar informações técnicas de acesso.</p>
        <p>Para pedir a exclusão antes do prazo, fale com o responsável pelo site informando o código do pedido.</p>
      </div>
      <a href="/">← Voltar</a>
    </main>
  );
}
