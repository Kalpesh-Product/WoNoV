import PropTypes from "prop-types";
import { Chip } from "@mui/material";

const TicketAttachments = ({ attachments = [], legacyImage = "" }) => {
  const files = Array.isArray(attachments) ? [...attachments] : [];

  if (legacyImage && !files.some((file) => file?.url === legacyImage)) {
    files.push({ url: legacyImage, name: "Image attachment" });
  }

  if (files.length === 0) return null;

  return (
    <div>
      <div className="ticket-attachments-row">
        <span>Attachments</span>
        <span>:</span>
        <span className="ticket-attachments-list">
          {files.map((attachment, index) => {
            const name = attachment?.name || `Attachment ${index + 1}`;
            return (
              <Chip
                key={attachment?.id || attachment?.url || index}
                component="a"
                href={attachment?.url}
                target="_blank"
                rel="noopener noreferrer"
                clickable
                label={name.length > 28
                  ? `${name.slice(0, 20)}...${name.includes(".") ? name.slice(name.lastIndexOf(".")) : ""}`
                  : name}
                title={name}
                size="small"
                variant="outlined"
                color="primary"
                sx={{ maxWidth: "100%", margin: 0 }}
              />
            );
          })}
        </span>
      </div>
    </div>
  );
};

TicketAttachments.propTypes = {
  attachments: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string,
      url: PropTypes.string,
      name: PropTypes.string,
    }),
  ),
  legacyImage: PropTypes.string,
};

export default TicketAttachments;
