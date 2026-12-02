import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Platform,
  Linking,
} from "react-native";
import {
  Text,
  Button,
  Card,
  ActivityIndicator,
  IconButton,
  Surface,
  Modal,
  Portal,
} from "react-native-paper";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { API_URL } from "../config/constants";
import { colors, commonStyles } from "../styles/CommonStyles";

const DocumentManager = ({ patientId }) => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [viewDocument, setViewDocument] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  // Fetch patient documents
  const fetchDocuments = async () => {
    if (!patientId) return;

    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`${API_URL}/documents/${patientId}`);
      if (!response.ok) {
        throw new Error("Failed to fetch documents");
      }

      const data = await response.json();
      setDocuments(data);
    } catch (error) {
      console.error("Error fetching documents:", error);
      setError("Failed to load documents. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Upload document
  const handleUpload = async () => {
    try {
      setUploading(true);
      setError(null);

      // Different approach based on platform
      if (Platform.OS === "web") {
        // Web platform approach - use HTML input element
        return new Promise((resolve) => {
          const input = document.createElement("input");
          input.type = "file";
          input.accept = "image/*,application/pdf,text/plain";

          input.onchange = async (e) => {
            try {
              const file = e.target.files[0];
              if (!file) {
                setUploading(false);
                return;
              }


              // Create FormData directly with File object
              const formData = new FormData();
              formData.append("document", file);


              const response = await fetch(
                `${API_URL}/documents/${patientId}`,
                {
                  method: "POST",
                  body: formData,
                }
              );

              if (!response.ok) {
                const errorText = await response.text();
                console.error("Upload error response:", errorText);
                throw new Error(errorText || "Failed to upload document");
              }

              // Refresh documents list
              await fetchDocuments();
              resolve();
            } catch (error) {
              console.error("Error in web upload:", error);
              setError(`Failed to upload: ${error.message}`);
              setUploading(false);
            }
          };

          // Trigger file selection dialog
          input.click();
        });
      } else {
        // Mobile platform approach
        const result = await DocumentPicker.getDocumentAsync({
          type: ["image/*", "application/pdf", "text/plain"],
          copyToCacheDirectory: true,
        });

        if (result.canceled) {
          setUploading(false);
          return;
        }

        const file = result.assets[0];

        // Create form data for upload
        const formData = new FormData();

        // For mobile
        const fileToUpload = {
          uri: file.uri,
          name:
            file.name ||
            `file-${Date.now()}${file.uri.substr(file.uri.lastIndexOf("."))}`,
          type: file.mimeType || "application/octet-stream",
        };

        formData.append("document", fileToUpload);

        // Upload to server
        const response = await fetch(`${API_URL}/documents/${patientId}`, {
          method: "POST",
          body: formData,
          headers: {
            // Only set Accept header, let Content-Type be set automatically
            Accept: "application/json",
          },
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.error("Upload error response:", errorText);
          throw new Error(errorText || "Failed to upload document");
        }

        // Refresh documents list
        await fetchDocuments();
      }
    } catch (error) {
      console.error("Error uploading document:", error);
      setError(`Failed to upload document: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };

  // Delete document
  const handleDelete = async (filename) => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(
        `${API_URL}/documents/${patientId}/${filename}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to delete document");
      }

      // Refresh documents list
      fetchDocuments();
    } catch (error) {
      console.error("Error deleting document:", error);
      setError("Failed to delete document. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // View document
  const handleView = (document) => {
    setViewDocument(document);
    setModalVisible(true);
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + " B";
    else if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
    else return (bytes / 1048576).toFixed(1) + " MB";
  };

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Load documents on mount and when patientId changes
  useEffect(() => {
    if (patientId) {
      fetchDocuments();
    }
  }, [patientId]);

  // Render document preview
  const renderDocumentPreview = (document) => {
    // For web platform, use Button with onPress instead of anchor
    if (Platform.OS === "web") {
      return (
        <Button
          mode="contained"
          icon={
            document.type === "image"
              ? "image"
              : document.type === "pdf"
              ? "file-pdf-box"
              : "file-document"
          }
          style={styles.viewButton}
          buttonColor={colors.primary}
          textColor={colors.white}
          onPress={() => {
            // Open in new tab
            window.open(
              `${API_URL}${document.path}`,
              "_blank",
              "noopener,noreferrer"
            );
          }}
        >
          View
        </Button>
      );
    }

    // For mobile platforms
    return (
      <Button
        mode="contained"
        icon={
          document.type === "image"
            ? "image"
            : document.type === "pdf"
            ? "file-pdf-box"
            : "file-document"
        }
        style={styles.viewButton}
        buttonColor={colors.primary}
        textColor={colors.white}
        onPress={() => handleView(document)}
      >
        View
      </Button>
    );
  };

  // Render document viewer modal
  const renderDocumentViewer = () => {
    if (!viewDocument) return null;

    const documentUrl = `${API_URL}${viewDocument.path}`;

    return (
      <Portal>
        <Modal
          visible={modalVisible}
          onDismiss={() => setModalVisible(false)}
          contentContainerStyle={styles.modalContainer}
        >
          <Surface style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text variant="titleMedium">{viewDocument.filename}</Text>
              <IconButton
                icon="close"
                size={24}
                onPress={() => setModalVisible(false)}
              />
            </View>

            {viewDocument.type === "image" ? (
              <Image
                source={{ uri: documentUrl }}
                style={styles.documentImage}
                resizeMode="contain"
              />
            ) : (
              <View style={styles.nonImagePreview}>
                <MaterialCommunityIcons
                  name={
                    viewDocument.type === "pdf"
                      ? "file-pdf-box"
                      : "file-document"
                  }
                  size={80}
                  color="#666"
                />
                <Text variant="bodyMedium" style={styles.previewText}>
                  This file can't be previewed directly.
                </Text>
                <Button
                  mode="contained"
                  onPress={() => Linking.openURL(documentUrl)}
                  style={styles.openButton}
                >
                  Open File
                </Button>
              </View>
            )}
          </Surface>
        </Modal>
      </Portal>
    );
  };

  return (
    <View style={styles.container}>
      <Text variant="titleMedium" style={styles.sectionHeader}>
        Patient Documents
      </Text>

      <Button
        mode="contained"
        icon="file-upload"
        loading={uploading}
        disabled={uploading}
        style={styles.uploadButton}
        buttonColor={colors.primary}
        textColor={colors.white}
        onPress={handleUpload}
      >
        Upload Document
      </Button>

      {error && <Text style={styles.errorText}>{error}</Text>}

      {loading && !uploading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" />
          <Text>Loading documents...</Text>
        </View>
      ) : documents.length === 0 ? (
        <Text style={styles.emptyText}>
          No documents have been uploaded for this patient.
        </Text>
      ) : (
        <ScrollView style={styles.documentList}>
          {documents.map((document) => (
            <Card key={document.filename} style={styles.documentCard}>
              <Card.Content>
                <View style={styles.documentHeader}>
                  <View style={styles.documentIcon}>
                    <MaterialCommunityIcons
                      name={
                        document.type === "image"
                          ? "image"
                          : document.type === "pdf"
                          ? "file-pdf-box"
                          : "file-document"
                      }
                      size={36}
                      color={colors.icon}
                    />
                  </View>
                  <View style={styles.documentInfo}>
                    <Text
                      variant="titleSmall"
                      numberOfLines={1}
                      style={styles.documentTitle}
                    >
                      {document.filename}
                    </Text>
                    <Text variant="bodySmall" style={styles.documentDetails}>
                      {formatFileSize(document.size)} • <Text>Uploaded</Text>{" "}
                      <Text>{formatDate(document.uploadDate)}</Text>
                    </Text>
                  </View>
                </View>
              </Card.Content>
              <Card.Actions style={styles.cardActions}>
                {renderDocumentPreview(document)}
                <Button
                  mode="outlined"
                  icon="delete"
                  style={styles.deleteButton}
                  textColor={colors.primary}
                  onPress={() => handleDelete(document.filename)}
                >
                  Delete
                </Button>
              </Card.Actions>
            </Card>
          ))}
        </ScrollView>
      )}

      {renderDocumentViewer()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
    marginBottom: 8,
  },
  sectionHeader: {
    fontWeight: "bold",
    marginBottom: 16,
    color: colors.text,
  },
  uploadButton: {
    marginBottom: 16,
    borderRadius: 8,
  },
  documentList: {
    maxHeight: 400,
  },
  documentCard: {
    marginBottom: 8,
    borderRadius: 12,
    backgroundColor: colors.surface,
    elevation: 2,
  },
  documentHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  documentIcon: {
    marginRight: 12,
    color: colors.icon,
  },
  documentInfo: {
    flex: 1,
  },
  documentTitle: {
    fontWeight: "500",
    color: colors.text,
  },
  documentDetails: {
    color: colors.textSecondary,
    marginTop: 4,
  },
  viewButton: {
    flex: 1,
    marginRight: 8,
    borderRadius: 8,
  },
  deleteButton: {
    flex: 1,
    marginLeft: 8,
    borderRadius: 8,
    borderColor: colors.error,
  },
  emptyText: {
    fontStyle: "italic",
    textAlign: "center",
    color: colors.textSecondary,
    padding: 20,
  },
  loadingContainer: {
    ...commonStyles.loadingContainer,
    padding: 24,
    borderRadius: 8,
  },
  errorText: {
    color: colors.error,
    marginTop: 8,
    marginBottom: 16,
    textAlign: "center",
  },
  modalContainer: {
    flex: 1,
    marginHorizontal: 20,
    marginVertical: 40,
  },
  modalContent: {
    flex: 1,
    borderRadius: 12,
    padding: 16,
    backgroundColor: colors.surface,
  },
  modalHeader: {
    ...commonStyles.titleContainer,
    marginBottom: 16,
  },
  documentImage: {
    flex: 1,
    width: "100%",
    height: "100%",
    borderRadius: 8,
  },
  nonImagePreview: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  previewText: {
    marginTop: 16,
    marginBottom: 16,
    textAlign: "center",
    color: colors.textSecondary,
  },
  openButton: {
    borderRadius: 8,
    backgroundColor: colors.primary,
  },
  cardActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 8,
  },
});

export default DocumentManager;
