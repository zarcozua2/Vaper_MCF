package tfg.vaperMCF.service;

import com.itextpdf.text.Document;
import com.itextpdf.text.DocumentException;
import com.itextpdf.text.FontFactory;
import com.itextpdf.text.Paragraph;
import com.itextpdf.text.pdf.PdfWriter;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import tfg.vaperMCF.dto.response.PedidoDto;

@Service
public class FacturaService {

    public byte[] generarFacturaPdf(PedidoDto pedido) {
        Document document = new Document();
        ByteArrayOutputStream out = new ByteArrayOutputStream();

        try {
            PdfWriter.getInstance(document, out);
            document.open();

            com.itextpdf.text.Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 20);
            com.itextpdf.text.Font normalFont = FontFactory.getFont(FontFactory.HELVETICA, 12);

            document.add(new Paragraph("Factura VaperMCF", titleFont));
            document.add(new Paragraph("---------------------------------------------------------", normalFont));
            document.add(new Paragraph("ID Pedido: " + pedido.getIdPedido(), normalFont));
            document.add(new Paragraph("Receptor: " + pedido.getNombreReceptor(), normalFont));
            document.add(new Paragraph("Dirección: " + pedido.getDireccionCompleta(), normalFont));
            document.add(new Paragraph("Fecha: " + pedido.getFechaPedido(), normalFont));
            document.add(new Paragraph("Estado Pago: " + pedido.getEstadoPago(), normalFont));
            document.add(new Paragraph("---------------------------------------------------------", normalFont));
            document.add(new Paragraph("Total pagado: " + pedido.getPrecioTotal() + " EUR", FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14)));
            
            document.close();
        } catch (DocumentException e) {
            e.printStackTrace();
        }

        return out.toByteArray();
    }
}
