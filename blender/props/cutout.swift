// Lifts the subject out of a photo (macOS Vision, on-device): swift cutout.swift in.png out.png
import AppKit
import CoreImage
import Vision

let a = CommandLine.arguments
let handler = VNImageRequestHandler(url: URL(fileURLWithPath: a[1]))
let request = VNGenerateForegroundInstanceMaskRequest()
try handler.perform([request])
guard let r = request.results?.first else { fatalError("no subject in \(a[1])") }
let buf = try r.generateMaskedImage(ofInstances: r.allInstances, from: handler, croppedToInstancesExtent: true)
try CIContext().writePNGRepresentation(of: CIImage(cvPixelBuffer: buf), to: URL(fileURLWithPath: a[2]),
    format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)
