import { Box, Modal, Typography, IconButton } from "@mui/material";
import ImageList from "@mui/material/ImageList";
import ImageListItem from "@mui/material/ImageListItem";
import { useState } from "react";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import KeyboardBackspaceIcon from "@mui/icons-material/KeyboardBackspace";
import CloseIcon from "@mui/icons-material/Close";

interface ImageGalleryModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  images: string[] | { url: string; imageDescription?: string }[];
}

/**
 * A reusable image gallery modal component
 * @param {boolean} open - Whether the modal is open
 * @param {function} onClose - Function to close the modal
 * @param {string} title - Title to display in the modal
 * @param {array} images - Array of image URLs or objects with url and imageDescription
 */
const ImageGalleryModal = ({
  open,
  onClose,
  title,
  images,
}: ImageGalleryModalProps) => {
  const normalizedImages = images.map((img) =>
    typeof img === "string" ? { url: img, imageDescription: "Image" } : img,
  );

  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(
    null,
  );

  const handleImageClick = (index: number) => {
    setSelectedImageIndex(index);
  };

  const handleCloseDetailedView = () => {
    setSelectedImageIndex(null);
  };

  const handlePrevImage = () => {
    if (selectedImageIndex !== null) {
      setSelectedImageIndex(
        (selectedImageIndex - 1 + normalizedImages.length) %
          normalizedImages.length,
      );
    }
  };

  const handleNextImage = () => {
    if (selectedImageIndex !== null) {
      setSelectedImageIndex((selectedImageIndex + 1) % normalizedImages.length);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      slotProps={{
        backdrop: {
          "aria-hidden": true, // tells screen readers to ignore the backdrop
        },
      }}
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Box
        role="dialog"
        aria-modal="true"
        aria-labelledby="image-gallery-modal"
        aria-describedby="image-gallery"
        sx={{
          bgcolor: "background.paper",
          boxShadow: 24,
          p: 4,
          maxWidth: "90%",
          maxHeight: "90%",
          borderRadius: 2,
          overflow: "auto",
          position: "relative",
        }}
      >
        <IconButton
          onClick={onClose}
          sx={{
            position: "absolute",
            right: 8,
            top: 8,
          }}
          aria-label="close"
        >
          <CloseIcon />
        </IconButton>
        <Typography variant="h6" component="h2" gutterBottom>
          {title}
        </Typography>

        {selectedImageIndex === null && (
          <ImageList
            sx={{ width: "100%", height: "auto", overflowY: "auto" }}
            cols={4}
            gap={8}
            tabIndex={0}
          >
            {normalizedImages.map((img, index) => (
              <ImageListItem key={index}>
                <img
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      handleImageClick(index);
                    }
                  }}
                  src={img.url}
                  alt={
                    img.imageDescription &&
                    img.imageDescription.trim() !== "Image"
                      ? img.imageDescription
                      : `${index === 0 ? `Hotel` : `Room`}`
                  }
                  loading="lazy"
                  style={{
                    width: "100%",
                    height: "150px",
                    objectFit: "cover",
                    cursor: "pointer",
                    borderRadius: "4px",
                  }}
                  onClick={() => handleImageClick(index)}
                />
              </ImageListItem>
            ))}
          </ImageList>
        )}

        {selectedImageIndex !== null && (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              position: "relative",
              mt: 2,
            }}
          >
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                width: "100%",
                alignItems: "center",
                mb: 2,
              }}
            >
              <Typography
                onClick={handleCloseDetailedView}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    handleCloseDetailedView();
                  }
                }}
                role="button"
                tabIndex={0}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  "&:hover": { color: "#2756b0", cursor: "pointer" },
                }}
              >
                <KeyboardBackspaceIcon sx={{ mr: 1 }} /> Return to Image Gallery
              </Typography>
            </Box>
            <Box
              sx={{
                width: "100%",
                maxwidth: "800px",
                display: "flex",
                justifyContent: "center",
              }}
            >
              <img
                src={normalizedImages[selectedImageIndex].url}
                alt={
                  normalizedImages[selectedImageIndex].imageDescription &&
                  normalizedImages[
                    selectedImageIndex
                  ].imageDescription.trim() !== "Image"
                    ? normalizedImages[selectedImageIndex].imageDescription
                    : `${selectedImageIndex === 0 ? `Hotel` : `Room`}`
                }
                style={{
                  maxWidth: "100%",
                  maxHeight: "60vh",
                  objectFit: "contain",
                }}
              />
            </Box>

            <Box
              display="flex"
              alignItems="center"
              justifyContent="center"
              gap={2}
            >
              <IconButton
                onClick={handlePrevImage}
                aria-label="Previous image"
                sx={{
                  "&:hover": { bgcolor: "rgba(255, 255, 255, 0.9)" },
                }}
              >
                <ArrowBackIosNewIcon />
              </IconButton>
              <Typography variant="body2" sx={{ textAlign: "center" }}>
                Image {selectedImageIndex + 1} of {normalizedImages.length}
              </Typography>
              <IconButton
                onClick={handleNextImage}
                aria-label="Next image"
                sx={{
                  "&:hover": { bgcolor: "rgba(255, 255, 255, 0.9)" },
                }}
              >
                <ArrowForwardIosIcon />
              </IconButton>
            </Box>
          </Box>
        )}
      </Box>
    </Modal>
  );
};

export default ImageGalleryModal;
