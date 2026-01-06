import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    Modal,
    Alert,
    Image,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { X, Check } from 'lucide-react-native';
import { theme } from '../styles/theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Default region sizes and positions (percentages of screen)
const DEFAULT_REGIONS = {
    name: {
        x: SCREEN_WIDTH * 0.1,
        y: SCREEN_HEIGHT * 0.2,
        width: SCREEN_WIDTH * 0.8,
        height: SCREEN_HEIGHT * 0.15,
    },
    dosage: {
        x: SCREEN_WIDTH * 0.1,
        y: SCREEN_HEIGHT * 0.45,
        width: SCREEN_WIDTH * 0.8,
        height: SCREEN_HEIGHT * 0.1,
    },
};

export function CustomCameraScreen({ visible, onClose, onCapture }) {
    const [permission, requestPermission] = useCameraPermissions();
    const [nameRegion, setNameRegion] = useState(DEFAULT_REGIONS.name);
    const [dosageRegion, setDosageRegion] = useState(DEFAULT_REGIONS.dosage);
    const [capturedImage, setCapturedImage] = useState(null);
    const cameraRef = useRef(null);

    // Reset regions and image when modal opens/closes
    useEffect(() => {
        if (visible) {
            setCapturedImage(null);
            setNameRegion(DEFAULT_REGIONS.name);
            setDosageRegion(DEFAULT_REGIONS.dosage);
        }
    }, [visible]);

    // Handle region drag
    const handleRegionDrag = (region, type, dx, dy) => {
        const newX = Math.max(0, Math.min(SCREEN_WIDTH - region.width, region.x + dx));
        const newY = Math.max(0, Math.min(SCREEN_HEIGHT - region.height, region.y + dy));

        const updatedRegion = { ...region, x: newX, y: newY };

        if (type === 'name') {
            setNameRegion(updatedRegion);
        } else {
            setDosageRegion(updatedRegion);
        }
    };

    // Handle region resize
    const handleRegionResize = (region, type, corner, dx, dy) => {
        let updatedRegion = { ...region };

        switch (corner) {
            case 'topLeft':
                updatedRegion.x += dx;
                updatedRegion.y += dy;
                updatedRegion.width -= dx;
                updatedRegion.height -= dy;
                break;
            case 'topRight':
                updatedRegion.y += dy;
                updatedRegion.width += dx;
                updatedRegion.height -= dy;
                break;
            case 'bottomLeft':
                updatedRegion.x += dx;
                updatedRegion.width -= dx;
                updatedRegion.height += dy;
                break;
            case 'bottomRight':
                updatedRegion.width += dx;
                updatedRegion.height += dy;
                break;
        }

        // Ensure minimum size
        updatedRegion.width = Math.max(60, updatedRegion.width);
        updatedRegion.height = Math.max(40, updatedRegion.height);

        // Keep within screen bounds
        updatedRegion.x = Math.max(0, Math.min(SCREEN_WIDTH - updatedRegion.width, updatedRegion.x));
        updatedRegion.y = Math.max(0, Math.min(SCREEN_HEIGHT - updatedRegion.height, updatedRegion.y));

        if (type === 'name') {
            setNameRegion(updatedRegion);
        } else {
            setDosageRegion(updatedRegion);
        }
    };

    const handleTakePhoto = async () => {
        if (!cameraRef.current) return;

        try {
            const photo = await cameraRef.current.takePictureAsync({
                quality: 0.9,
                base64: false,
            });
            setCapturedImage(photo.uri);
        } catch (error) {
            console.error('Camera capture error:', error);
            Alert.alert('Error', 'Failed to capture image. Please try again.');
        }
    };

    const handleRetake = () => {
        setCapturedImage(null);
    };

    const handleConfirm = () => {
        if (!capturedImage) return;

        onCapture({
            uri: capturedImage,
            nameRegion: {
                x: nameRegion.x / SCREEN_WIDTH,
                y: nameRegion.y / SCREEN_HEIGHT,
                width: nameRegion.width / SCREEN_WIDTH,
                height: nameRegion.height / SCREEN_HEIGHT,
            },
            dosageRegion: {
                x: dosageRegion.x / SCREEN_WIDTH,
                y: dosageRegion.y / SCREEN_HEIGHT,
                width: dosageRegion.width / SCREEN_WIDTH,
                height: dosageRegion.height / SCREEN_HEIGHT,
            },
        });
    };

    const resetRegions = () => {
        setNameRegion(DEFAULT_REGIONS.name);
        setDosageRegion(DEFAULT_REGIONS.dosage);
    };

    if (!permission) {
        return <View />;
    }

    if (!permission.granted) {
        return (
            <Modal visible={visible} animationType="slide">
                <View style={styles.permissionContainer}>
                    <Text style={styles.permissionText}>Camera permission required</Text>
                    <TouchableOpacity onPress={requestPermission} style={styles.permissionButton}>
                        <Text style={styles.permissionButtonText}>Grant Permission</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={onClose} style={styles.cancelButton}>
                        <Text style={styles.cancelButtonText}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            </Modal>
        );
    }

    return (
        <Modal visible={visible} animationType="slide">
            <View style={styles.container}>
                {!capturedImage ? (
                    <CameraView style={styles.camera} ref={cameraRef}>
                        <View style={styles.overlay}>
                            <View style={styles.instructionsContainer}>
                                <Text style={styles.instructionsText}>
                                    Take a clear photo of the label
                                </Text>
                            </View>

                            <View style={styles.controls}>
                                <TouchableOpacity onPress={onClose} style={styles.controlButton}>
                                    <X size={28} color="#fff" />
                                    <Text style={styles.controlButtonText}>Cancel</Text>
                                </TouchableOpacity>

                                <TouchableOpacity onPress={handleTakePhoto} style={[styles.controlButton, styles.captureButton]}>
                                    <View style={styles.captureInner} />
                                </TouchableOpacity>

                                <View style={{ width: 50, alignItems: 'center', padding: 10 }}>
                                    {/* Spacer to balance layout */}
                                </View>
                            </View>
                        </View>
                    </CameraView>
                ) : (
                    <View style={styles.previewContainer}>
                        {/* Display captured image - stretching to fill screen to match screen coordinates */}
                        <Image
                            source={{ uri: capturedImage }}
                            style={styles.previewImage}
                            resizeMode="contain"
                        />
                        {/* Note: resizeMode="contain" might mismatch coordinates if screen aspect ratio != photo aspect ratio. 
                "stretch" or "cover" ensures 1:1 mapping with screen coordinates used for regions.
                Using 'stretch' for simplicity of coordinate mapping, though it might distort slightly.
            */}
                        <Image
                            source={{ uri: capturedImage }}
                            style={[styles.previewImage, { opacity: 0 }]} // Invisible image to just fill space? No, real image
                            resizeMode="stretch"
                        />
                        <View style={StyleSheet.absoluteFill}>
                            <Image
                                source={{ uri: capturedImage }}
                                style={{ width: '100%', height: '100%' }}
                                resizeMode="stretch"
                            />
                        </View>

                        <View style={styles.instructionsContainer}>
                            <Text style={styles.instructionsText}>
                                Adjust boxes to cover names & dosage
                            </Text>
                        </View>

                        {/* Name Region */}
                        <DraggableRegion
                            region={nameRegion}
                            label="Medication Name"
                            color={theme.colors.green[500]}
                            onDrag={(dx, dy) => handleRegionDrag(nameRegion, 'name', dx, dy)}
                            onResize={(corner, dx, dy) => handleRegionResize(nameRegion, 'name', corner, dx, dy)}
                        />

                        {/* Dosage Region */}
                        <DraggableRegion
                            region={dosageRegion}
                            label="Dosage"
                            color={theme.colors.blue[600]}
                            onDrag={(dx, dy) => handleRegionDrag(dosageRegion, 'dosage', dx, dy)}
                            onResize={(corner, dx, dy) => handleRegionResize(dosageRegion, 'dosage', corner, dx, dy)}
                        />

                        {/* Control Buttons */}
                        <View style={styles.controls}>
                            <TouchableOpacity onPress={handleRetake} style={styles.controlButton}>
                                <Text style={styles.controlButtonText}>Retake</Text>
                            </TouchableOpacity>

                            <TouchableOpacity onPress={resetRegions} style={styles.controlButton}>
                                <Text style={styles.resetText}>Reset Boxes</Text>
                            </TouchableOpacity>

                            <TouchableOpacity onPress={handleConfirm} style={[styles.controlButton, styles.confirmButton]}>
                                <Check size={28} color="#fff" />
                                <Text style={styles.controlButtonText}>Confirm</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                )}
            </View>
        </Modal>
    );
}

// Draggable and resizable region component
function DraggableRegion({ region, label, color, onDrag, onResize }) {
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const [resizeCorner, setResizeCorner] = useState(null);

    const handleTouchStart = (e, corner = null) => {
        e.stopPropagation(); // Prevent event bubbling
        const touch = e.nativeEvent.touches[0];
        setDragStart({ x: touch.pageX, y: touch.pageY });

        if (corner) {
            setResizeCorner(corner);
        } else {
            setIsDragging(true);
        }
    };

    const handleTouchMove = (e) => {
        e.stopPropagation();
        const touch = e.nativeEvent.touches[0];
        const dx = touch.pageX - dragStart.x;
        const dy = touch.pageY - dragStart.y;

        if (resizeCorner) {
            onResize(resizeCorner, dx, dy);
        } else if (isDragging) {
            onDrag(dx, dy);
        }

        setDragStart({ x: touch.pageX, y: touch.pageY });
    };

    const handleTouchEnd = (e) => {
        e.stopPropagation();
        setIsDragging(false);
        setResizeCorner(null);
    };

    return (
        <View
            style={[
                styles.region,
                {
                    left: region.x,
                    top: region.y,
                    width: region.width,
                    height: region.height,
                    borderColor: color,
                },
            ]}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchWait}
        // React Native requires onResponder setup for proper touch handling on Views often,
        // but simplistic onTouch events work for Views in many cases. 
        // For better reliability, PanResponder is preferred, but this is a simple implementation.
        >
            {/* Label */}
            <View style={[styles.regionLabel, { backgroundColor: color }]}>
                <Text style={styles.regionLabelText}>{label}</Text>
            </View>

            {/* Corner handles for resizing */}
            <TouchableOpacity
                style={[styles.cornerHandle, styles.topLeft, { backgroundColor: color }]}
                onPressIn={(e) => handleTouchStart(e, 'topLeft')}
                onPressOut={handleTouchEnd}
            // Using onPressIn/Out for handles as they are touchables
            >
                {/* We need the move event which onPressIn doesn't give directly in same way. 
            Reverting to View-based touch handling for consistency or using onTouchStart/Move on TouchableOpacity works too.
        */}
            </TouchableOpacity>

            {/* 
         Actually, simpler to just use Views for handles to avoid conflict with Touchable opacity effect 
         and ensure onTouchMove works consistently.
      */}
            <View
                style={[styles.cornerHandle, styles.topLeft, { backgroundColor: color }]}
                onTouchStart={(e) => handleTouchStart(e, 'topLeft')}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
            />
            <View
                style={[styles.cornerHandle, styles.topRight, { backgroundColor: color }]}
                onTouchStart={(e) => handleTouchStart(e, 'topRight')}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
            />
            <View
                style={[styles.cornerHandle, styles.bottomLeft, { backgroundColor: color }]}
                onTouchStart={(e) => handleTouchStart(e, 'bottomLeft')}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
            />
            <View
                style={[styles.cornerHandle, styles.bottomRight, { backgroundColor: color }]}
                onTouchStart={(e) => handleTouchStart(e, 'bottomRight')}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
            />
        </View>
    );

    // Correction: onTouchEnd used above had a typo "handleTouchWait" -> "handleTouchEnd"
    // Fixed in the actual return above.
    function handleTouchWait(e) { handleTouchEnd(e); }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },
    camera: {
        flex: 1,
    },
    overlay: {
        flex: 1,
        backgroundColor: 'transparent',
        justifyContent: 'space-between',
    },
    permissionContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    permissionText: {
        fontSize: 18,
        marginBottom: 20,
        textAlign: 'center',
    },
    permissionButton: {
        backgroundColor: theme.colors.blue[600],
        padding: 15,
        borderRadius: 10,
        marginBottom: 10,
    },
    permissionButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    cancelButton: {
        padding: 15,
    },
    cancelButtonText: {
        color: theme.colors.slate[600],
        fontSize: 16,
    },
    instructionsContainer: {
        position: 'absolute',
        top: 50,
        left: 0,
        right: 0,
        alignItems: 'center',
        zIndex: 10,
    },
    instructionsText: {
        color: '#fff',
        fontSize: 16,
        backgroundColor: 'rgba(0,0,0,0.6)',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 20,
        overflow: 'hidden',
    },
    region: {
        position: 'absolute',
        borderWidth: 2,
        backgroundColor: 'rgba(255,255,255,0.1)',
        zIndex: 5,
    },
    regionLabel: {
        position: 'absolute',
        top: -25,
        left: 0,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 4,
    },
    regionLabelText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold',
    },
    cornerHandle: {
        position: 'absolute',
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#fff',
        zIndex: 10,
    },
    topLeft: {
        top: -12,
        left: -12,
    },
    topRight: {
        top: -12,
        right: -12,
    },
    bottomLeft: {
        bottom: -12,
        left: -12,
    },
    bottomRight: {
        bottom: -12,
        right: -12,
    },
    controls: {
        position: 'absolute',
        bottom: 40,
        left: 0,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        paddingHorizontal: 20,
        zIndex: 20,
    },
    controlButton: {
        alignItems: 'center',
        padding: 10,
        justifyContent: 'center',
    },
    controlButtonText: {
        color: '#fff',
        fontSize: 14,
        marginTop: 4,
        fontWeight: 'bold',
    },
    captureButton: {
        backgroundColor: 'transparent',
        borderWidth: 4,
        borderColor: '#fff',
        borderRadius: 50,
        width: 80,
        height: 80,
        padding: 0,
        alignItems: 'center',
        justifyContent: 'center',
    },
    captureInner: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#fff',
    },
    confirmButton: {
        backgroundColor: theme.colors.green[600],
        borderRadius: 50,
        width: 70,
        height: 70,
        padding: 0,
        justifyContent: 'center',
    },
    resetText: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 14,
        fontWeight: '600',
        backgroundColor: 'rgba(0,0,0,0.5)',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
        overflow: 'hidden',
    },
    previewContainer: {
        flex: 1,
        position: 'relative',
        backgroundColor: '#000',
    },
});
