package com.eduveda.coursemanagement.service;

import com.eduveda.coursemanagement.entity.Resource;
import com.eduveda.coursemanagement.repository.ResourceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ResourceService {

    @Autowired
    private ResourceRepository resourceRepository;

    public List<Resource> getResourcesByCourseId(Long courseId) {
        return resourceRepository.findByCourseId(courseId);
    }

    public List<Resource> getAllResources() {
        return resourceRepository.findAll();
    }

    public Optional<Resource> getResourceById(Long id) {
        return resourceRepository.findById(id);
    }

    public Resource createResource(Resource resource) {
        return resourceRepository.save(resource);
    }

    public Resource updateResource(Long id, Resource resourceDetails) {
        Optional<Resource> optionalResource = resourceRepository.findById(id);
        if (optionalResource.isPresent()) {
            Resource resource = optionalResource.get();
            resource.setTitle(resourceDetails.getTitle());
            resource.setDuration(resourceDetails.getDuration());
            resource.setYoutubeId(resourceDetails.getYoutubeId());
            resource.setUpdatedBy(resourceDetails.getUpdatedBy());
            resource.setVersion(resource.getVersion() + 1);
            return resourceRepository.save(resource);
        }
        return null;
    }

    public void deleteResource(Long id) {
        resourceRepository.deleteById(id);
    }
}

