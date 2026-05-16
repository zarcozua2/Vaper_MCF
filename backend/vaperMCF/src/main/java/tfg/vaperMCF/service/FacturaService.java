package tfg.vaperMCF.service;

import com.itextpdf.text.*;
import com.itextpdf.text.pdf.PdfPCell;
import com.itextpdf.text.pdf.PdfPTable;
import com.itextpdf.text.pdf.PdfWriter;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import org.springframework.util.StreamUtils;

import tfg.vaperMCF.dto.response.DetallePedidoDto;
import tfg.vaperMCF.dto.response.PedidoDto;

import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.format.DateTimeFormatter;

@Service
public class FacturaService {

    public byte[] generarFacturaPdf(PedidoDto pedido) {
        System.setProperty("java.awt.headless", "true");

        Document document = new Document(PageSize.A4);
        ByteArrayOutputStream out = new ByteArrayOutputStream();

        try {
            PdfWriter.getInstance(document, out);
            document.open();

            // Fuentes
            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 22);
            Font headerFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12);
            Font normalFont = FontFactory.getFont(FontFactory.HELVETICA, 10);
            Font totalFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12);

            // 1. LOGO CENTRADO
            try {
                ClassPathResource res = new ClassPathResource("img/logo.png");
                if (res.exists()) {
                    byte[] imageBytes = StreamUtils.copyToByteArray(res.getInputStream());
                    Image logo = Image.getInstance(imageBytes);
                    logo.scaleToFit(100, 100);
                    logo.setAlignment(Element.ALIGN_CENTER);
                    document.add(logo);
                }
            } catch (Exception e) {
                System.out.println("Logo no encontrado, continuando sin él: " + e.getMessage());
            }

            // 2. TÍTULO Y DATOS CABECERA (Empresa)
            Paragraph titulo = new Paragraph("VaperMCF.S.L.", titleFont);
            titulo.setAlignment(Element.ALIGN_CENTER);
            titulo.setSpacingAfter(2); // Espacio mínimo para que el CIF esté pegado
            document.add(titulo);

            // CIF de la empresa
            Paragraph cifEmpresa = new Paragraph("CIF: B-12345678", normalFont);
            cifEmpresa.setAlignment(Element.ALIGN_CENTER);
            cifEmpresa.setSpacingAfter(20); // Espacio de separación con la tabla de datos
            document.add(cifEmpresa);

            // Tabla de información del cliente y pedido
            PdfPTable infoTable = new PdfPTable(2);
            infoTable.setWidthPercentage(100);
            infoTable.addCell(createSimpleCell(
                    "Receptor: " + (pedido.getNombreReceptor() != null ? pedido.getNombreReceptor() : "N/A"),
                    normalFont));
            infoTable.addCell(createSimpleCell(
                    "DNI: " + (pedido.getDni() != null ? pedido.getDni() : "N/A"), normalFont));
            infoTable.addCell(createSimpleCell(
                    "Telefono: " + (pedido.getTelefonoContacto() != null ? pedido.getTelefonoContacto() : "N/A"),
                    normalFont));
            infoTable.addCell(createSimpleCell("ID Pedido: #" + pedido.getIdPedido(), normalFont));
            infoTable.addCell(createSimpleCell(
                    "Dirección: " + (pedido.getDireccionCompleta() != null ? pedido.getDireccionCompleta() : "N/A"),
                    normalFont));

            // Formateo de fecha limpio
            DateTimeFormatter formatoFinal = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm:ss");
            String fechaLimpia = (pedido.getFechaPedido() != null)
                    ? pedido.getFechaPedido().format(formatoFinal)
                    : "N/A";

            infoTable.addCell(createSimpleCell("Fecha: " + fechaLimpia, normalFont));
            infoTable.setSpacingAfter(20);
            document.add(infoTable);

            // 3. TABLA DE PRODUCTOS
            PdfPTable table = new PdfPTable(4);
            table.setWidthPercentage(100);
            table.setWidths(new float[] { 40, 15, 20, 25 });

            table.addCell(createHeaderCell("Producto", headerFont));
            table.addCell(createHeaderCell("Cant.", headerFont));
            table.addCell(createHeaderCell("Precio U.", headerFont));
            table.addCell(createHeaderCell("Total", headerFont));

            if (pedido.getDetalles() != null) {
                for (DetallePedidoDto item : pedido.getDetalles()) {
                    String nombreProd = (item.getProducto() != null) ? item.getProducto().getNombre() : "Producto";
                    table.addCell(new Phrase(nombreProd, normalFont));
                    table.addCell(new Phrase(String.valueOf(item.getCantidad()), normalFont));
                    table.addCell(new Phrase(String.valueOf(item.getPrecioUnitarioFijo()) + " €", normalFont));
                    table.addCell(new Phrase(String.valueOf(item.getSubtotal()) + " €", normalFont));
                }
            }

            document.add(table);

            // 4. SECCIÓN DE TOTALES
            BigDecimal sumaSubtotales = BigDecimal.ZERO;
            if (pedido.getDetalles() != null) {
                for (DetallePedidoDto item : pedido.getDetalles()) {
                    if (item.getSubtotal() != null) {
                        sumaSubtotales = sumaSubtotales.add(item.getSubtotal());
                    }
                }
            }

            BigDecimal totalConIva = (pedido.getPrecioTotal() != null) ? pedido.getPrecioTotal() : BigDecimal.ZERO;
            BigDecimal descuento = sumaSubtotales.subtract(totalConIva);
            if (descuento.compareTo(BigDecimal.ZERO) < 0) {
                descuento = BigDecimal.ZERO;
            }

            BigDecimal baseImponible = totalConIva.divide(BigDecimal.valueOf(1.21), 2, RoundingMode.HALF_UP);
            BigDecimal cuotaIva = totalConIva.subtract(baseImponible);

            PdfPTable totalTable = new PdfPTable(2);
            totalTable.setWidthPercentage(40);
            totalTable.setHorizontalAlignment(Element.ALIGN_RIGHT);
            totalTable.setSpacingBefore(20);

            totalTable.addCell(createSimpleCell("Suma de Productos:", normalFont));
            totalTable.addCell(createRightCell(String.format("%.2f €", sumaSubtotales), normalFont));

            if (descuento.compareTo(new BigDecimal("0.01")) > 0) {
                totalTable.addCell(createSimpleCell("Descuento Aplicado:", normalFont));
                totalTable.addCell(createRightCell(String.format("-%.2f €", descuento), normalFont));
            }

            totalTable.addCell(createSimpleCell("Base Imponible:", normalFont));
            totalTable.addCell(createRightCell(String.format("%.2f €", baseImponible), normalFont));

            totalTable.addCell(createSimpleCell("IVA (21%):", normalFont));
            totalTable.addCell(createRightCell(String.format("%.2f €", cuotaIva), normalFont));

            PdfPCell totalLabel = createSimpleCell("TOTAL A PAGAR:", totalFont);
            totalLabel.setBackgroundColor(BaseColor.LIGHT_GRAY);
            totalTable.addCell(totalLabel);

            PdfPCell totalValue = createRightCell(String.format("%.2f €", totalConIva), totalFont);
            totalValue.setBackgroundColor(BaseColor.LIGHT_GRAY);
            totalTable.addCell(totalValue);

            document.add(totalTable);

            document.close();
        } catch (Exception e) {
            e.printStackTrace();
        }

        return out.toByteArray();
    }

    private PdfPCell createHeaderCell(String text, Font font) {
        PdfPCell cell = new PdfPCell(new Phrase(text, font));
        cell.setHorizontalAlignment(Element.ALIGN_CENTER);
        cell.setPadding(8);
        cell.setBackgroundColor(BaseColor.LIGHT_GRAY);
        return cell;
    }

    private PdfPCell createSimpleCell(String text, Font font) {
        PdfPCell cell = new PdfPCell(new Phrase(text, font));
        cell.setBorder(Rectangle.NO_BORDER);
        cell.setPadding(5);
        return cell;
    }

    private PdfPCell createRightCell(String text, Font font) {
        PdfPCell cell = new PdfPCell(new Phrase(text, font));
        cell.setBorder(Rectangle.NO_BORDER);
        cell.setHorizontalAlignment(Element.ALIGN_RIGHT);
        cell.setPadding(5);
        return cell;
    }
}